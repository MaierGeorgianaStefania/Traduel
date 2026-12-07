package ro.traduel.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import ro.traduel.model.TranslationProvider;
import ro.traduel.model.TranslationResult;

import java.util.List;
import java.util.UUID;

@Getter
@AllArgsConstructor
public class TranslateResponse {
    private final UUID sessionId;
    private final List<TranslationResult> results;
    private final List<TranslationProvider> failedProviders;
}
