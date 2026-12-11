package ro.traduel;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import ro.traduel.adapter.TranslationAdapterFactory;
import ro.traduel.service.TranslationService;
import ro.traduel.service.TranslationHistoryService;
import ro.traduel.repository.TranslationHistoryRepository;
import ro.traduel.repository.SavedTranslationRepository;

@SpringBootApplication
public class TraduelApplication {
    public static void main(String[] args) {
        SpringApplication.run(TraduelApplication.class, args);
    }

    @Bean
    public TranslationService translationService(TranslationHistoryRepository history) {
        return new TranslationService(TranslationAdapterFactory.createAdapters(), history);
    }
    @Bean
    public TranslationHistoryRepository translationHistoryRepository() {
        return new TranslationHistoryRepository();
    }

    @Bean
    public TranslationHistoryService translationHistoryService(TranslationHistoryRepository history,
                                                               SavedTranslationRepository savedTranslations) {
        return new TranslationHistoryService(history, savedTranslations);
    }
}
