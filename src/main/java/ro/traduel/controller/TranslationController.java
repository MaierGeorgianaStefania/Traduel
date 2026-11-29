package ro.traduel.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import ro.traduel.dto.TranslateRequest;
import ro.traduel.dto.TranslateResponse;
import ro.traduel.model.Language;
import ro.traduel.model.TranslationProvider;
import ro.traduel.model.TranslationRequest;
import ro.traduel.service.TranslationService;

import java.util.Arrays;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173"})
@RequiredArgsConstructor
public class TranslationController {
    private final TranslationService translationService;

    @GetMapping("/languages")
    public List<Map<String, String>> getLanguages() {
        return Arrays.stream(Language.values())
                .map(language -> Map.of("value", language.name(), "code", language.getCode(),
                        "displayName", language.getDisplayName()))
                .toList();
    }

    @GetMapping("/providers")
    public List<TranslationProvider> getProviders() {
        return translationService.getProviders();
    }

    @PostMapping("/translations")
    public ResponseEntity<TranslateResponse> translate(@Valid @RequestBody TranslateRequest input) {
        if (input.getSourceLanguage() == input.getTargetLanguage()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Alege limbi diferite.");
        }
        TranslationRequest request = new TranslationRequest(input.getText(),
                input.getSourceLanguage(), input.getTargetLanguage());
        try {
            TranslateResponse response = translationService.translate(request);
            HttpStatus status = response.getResults().isEmpty() ? HttpStatus.BAD_GATEWAY : HttpStatus.OK;
            return ResponseEntity.status(status).body(response);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Traducerea a fost întreruptă.");
        }
    }
}
