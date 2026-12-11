package ro.traduel.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "translation_history")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SavedTranslation {
    @Id
    @Column(name = "session_id")
    private UUID sessionId;

    @Column(nullable = false, columnDefinition = "text")
    private String originalText;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Language sourceLanguage;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Language targetLanguage;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private TranslationProvider provider;

    @Column(nullable = false, columnDefinition = "text")
    private String finalText;

    @Column(nullable = false)
    private LocalDateTime savedAt;
}
