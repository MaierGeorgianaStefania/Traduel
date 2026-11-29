package ro.traduel.service;

import lombok.RequiredArgsConstructor;
import ro.traduel.adapter.TranslationAdapter;
import ro.traduel.dto.TranslateResponse;
import ro.traduel.model.TranslationProvider;
import ro.traduel.model.TranslationRequest;
import ro.traduel.model.TranslationResult;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

@RequiredArgsConstructor
public class TranslationService {
    private final List<TranslationAdapter> adapters;

    public List<TranslationProvider> getProviders() {
        return adapters.stream().map(TranslationAdapter::getProvider).toList();
    }

    public TranslateResponse translate(TranslationRequest request) throws InterruptedException {
        List<TranslationResult> results = new ArrayList<>();
        List<TranslationProvider> failedProviders = new ArrayList<>();
        for (TranslationAdapter adapter : adapters) {
            try {
                results.add(adapter.translate(request));
            } catch (IOException e) {
                failedProviders.add(adapter.getProvider());
            }
        }
        return new TranslateResponse(results, failedProviders);
    }
}
