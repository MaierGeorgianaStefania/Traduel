package ro.traduel.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import ro.traduel.model.Language;
import ro.traduel.model.TranslationProvider;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@AllArgsConstructor
public class TranslationHistoryEntry {
    private final UUID sessionId;
    private final String originalText;
    private final Language sourceLanguage;
    private final Language targetLanguage;
    private final TranslationProvider provider;
    private final String finalText;
    private final LocalDateTime savedAt;
}
