package ro.traduel.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import ro.traduel.dto.SaveTranslationRequest;
import ro.traduel.dto.TranslationHistoryEntry;
import ro.traduel.service.TranslationHistoryService;

import java.util.List;
import java.util.NoSuchElementException;
import java.util.UUID;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173"})
@RequiredArgsConstructor
public class TranslationHistoryController {
    private final TranslationHistoryService historyService;

    @GetMapping("/history")
    public List<TranslationHistoryEntry> getHistory() {
        return historyService.findAll();
    }

    @PostMapping("/translations/{sessionId}/final")
    public TranslationHistoryEntry saveFinal(@PathVariable UUID sessionId,
                                              @Valid @RequestBody SaveTranslationRequest input) {
        try {
            return historyService.saveFinal(sessionId, input);
        } catch (NoSuchElementException e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Sesiunea nu mai există.");
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Furnizorul nu aparține sesiunii.");
        }
    }
}
