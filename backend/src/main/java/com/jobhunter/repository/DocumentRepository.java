package com.jobhunter.repository;

import com.jobhunter.domain.Document;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface DocumentRepository extends JpaRepository<Document, UUID> {
    List<Document> findByJobApplicationIdOrderByUploadedAtDesc(UUID jobApplicationId);
}
