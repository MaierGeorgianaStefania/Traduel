package ro.traduel.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import ro.traduel.model.SavedTranslation;

import java.util.List;
import java.util.UUID;

public interface SavedTranslationRepository extends JpaRepository<SavedTranslation, UUID> {
    List<SavedTranslation> findAllByOrderBySavedAtDesc();
}
