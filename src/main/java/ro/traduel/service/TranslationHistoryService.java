package ro.traduel.service;

import lombok.RequiredArgsConstructor;
import ro.traduel.dto.SaveTranslationRequest;
import ro.traduel.dto.TranslationHistoryEntry;
import ro.traduel.model.TranslationRevision;
import ro.traduel.model.SavedTranslation;
import ro.traduel.model.TranslationSession;
import ro.traduel.repository.TranslationHistoryRepository;
import ro.traduel.repository.SavedTranslationRepository;

import java.util.List;
import java.util.NoSuchElementException;
import java.util.UUID;

@RequiredArgsConstructor
public class TranslationHistoryService {
    private final TranslationHistoryRepository history;
    private final SavedTranslationRepository savedTranslations;

    public TranslationHistoryEntry saveFinal(UUID sessionId, SaveTranslationRequest input) {
        synchronized (history) {
            TranslationSession session = history.findById(sessionId)
                    .orElseThrow(() -> new NoSuchElementException("Session not found."));
            if (session.getResults().stream().noneMatch(result -> result.getProvider() == input.getProvider())) {
                throw new IllegalArgumentException("Provider not available in this session.");
            }
            new TranslationSessionService(history).selectResult(sessionId, input.getProvider(), "");
            new PostEditingService(history).saveRevision(sessionId, input.getFinalText());
            TranslationHistoryEntry entry = toEntry(session);
            savedTranslations.save(new SavedTranslation(entry.getSessionId(), entry.getOriginalText(),
                    entry.getSourceLanguage(), entry.getTargetLanguage(), entry.getProvider(),
                    entry.getFinalText(), entry.getSavedAt()));
            return entry;
        }
    }

    public List<TranslationHistoryEntry> findAll() {
        return savedTranslations.findAllByOrderBySavedAtDesc().stream()
                .map(saved -> new TranslationHistoryEntry(saved.getSessionId(), saved.getOriginalText(),
                        saved.getSourceLanguage(), saved.getTargetLanguage(), saved.getProvider(),
                        saved.getFinalText(), saved.getSavedAt()))
                .toList();
    }

    private TranslationHistoryEntry toEntry(TranslationSession session) {
        List<TranslationRevision> revisions = session.getRevisions();
        TranslationRevision revision = revisions.getLast();
        return new TranslationHistoryEntry(session.getId(), session.getRequest().getText(),
                session.getRequest().getSourceLanguage(), session.getRequest().getTargetLanguage(),
                revision.getSelection().getResult().getProvider(), revision.getEditedText(), revision.getCreatedAt());
    }
}
