package ro.traduel;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import ro.traduel.adapter.TranslationAdapterFactory;
import ro.traduel.service.TranslationService;

@SpringBootApplication
public class TraduelApplication {
    public static void main(String[] args) {
        SpringApplication.run(TraduelApplication.class, args);
    }

    @Bean
    public TranslationService translationService() {
        return new TranslationService(TranslationAdapterFactory.createAdapters());
    }
}
