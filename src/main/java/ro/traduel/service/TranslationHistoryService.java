package ro.traduel.service;

import lombok.RequiredArgsConstructor;
import ro.traduel.dto.SaveTranslationRequest;
import ro.traduel.dto.TranslationHistoryEntry;
import ro.traduel.model.TranslationRevision;
import ro.traduel.model.TranslationSession;
import ro.traduel.repository.TranslationHistoryRepository;

import java.util.Comparator;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.UUID;

@RequiredArgsConstructor
public class TranslationHistoryService {
    private final TranslationHistoryRepository history;

    public TranslationHistoryEntry saveFinal(UUID sessionId, SaveTranslationRequest input) {
        synchronized (history) {
            TranslationSession session = history.findById(sessionId)
                    .orElseThrow(() -> new NoSuchElementException("Session not found."));
            if (session.getResults().stream().noneMatch(result -> result.getProvider() == input.getProvider())) {
                throw new IllegalArgumentException("Provider not available in this session.");
            }
            new TranslationSessionService(history).selectResult(sessionId, input.getProvider(), "");
            new PostEditingService(history).saveRevision(sessionId, input.getFinalText());
            return toEntry(session);
        }
    }

    public List<TranslationHistoryEntry> findAll() {
        synchronized (history) {
            return history.findAll().stream()
                    .filter(session -> !session.getRevisions().isEmpty())
                    .map(this::toEntry)
                    .sorted(Comparator.comparing(TranslationHistoryEntry::getSavedAt).reversed())
                    .toList();
        }
    }

    private TranslationHistoryEntry toEntry(TranslationSession session) {
        List<TranslationRevision> revisions = session.getRevisions();
        TranslationRevision revision = revisions.getLast();
        return new TranslationHistoryEntry(session.getId(), session.getRequest().getText(),
                session.getRequest().getSourceLanguage(), session.getRequest().getTargetLanguage(),
                revision.getSelection().getResult().getProvider(), revision.getEditedText(), revision.getCreatedAt());
    }
}
