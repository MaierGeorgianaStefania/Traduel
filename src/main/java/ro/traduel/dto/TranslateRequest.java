package ro.traduel.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import ro.traduel.model.Language;

@Data
public class TranslateRequest {
    @NotBlank
    private String text;
    @NotNull
    private Language sourceLanguage;
    @NotNull
    private Language targetLanguage;
}
