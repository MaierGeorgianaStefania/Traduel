package ro.traduel.adapter;

import java.util.ArrayList;
import java.util.List;

public final class TranslationAdapterFactory {
    private TranslationAdapterFactory() {
    }

    public static List<TranslationAdapter> createAdapters() {
        List<TranslationAdapter> adapters = new ArrayList<>();
        String deepLKey = System.getenv("DEEPL_API_KEY");
        if (deepLKey != null && !deepLKey.isBlank()) {
            adapters.add(new DeepLAdapter(deepLKey.strip()));
        }
        adapters.add(new MyMemoryAdapter());
        String googleKey = System.getenv("GOOGLE_API_KEY");
        if (googleKey != null && !googleKey.isBlank()) {
            adapters.add(new GoogleAdapter(googleKey));
        }
        String openAIKey = System.getenv("OPENAI_API_KEY");
        if (openAIKey != null && !openAIKey.isBlank()) {
            adapters.add(new OpenAIAdapter(openAIKey));
        }
        String anthropicKey = System.getenv("ANTHROPIC_API_KEY");
        if (anthropicKey != null && !anthropicKey.isBlank()) {
            adapters.add(new ClaudeAdapter(anthropicKey));
        }
        return adapters;
    }

}
