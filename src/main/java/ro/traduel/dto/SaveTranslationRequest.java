package ro.traduel.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import ro.traduel.model.TranslationProvider;

@Data
public class SaveTranslationRequest {
    @NotNull
    private TranslationProvider provider;
    @NotBlank
    private String finalText;
}
