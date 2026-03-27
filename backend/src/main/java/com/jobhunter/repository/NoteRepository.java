package com.jobhunter.repository;

import com.jobhunter.domain.Note;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface NoteRepository extends JpaRepository<Note, UUID> {
    List<Note> findByJobApplicationIdOrderByCreatedAtDesc(UUID jobApplicationId);
    List<Note> findByJobApplicationIdAndStageIdOrderByCreatedAtDesc(UUID jobApplicationId, UUID stageId);
}
