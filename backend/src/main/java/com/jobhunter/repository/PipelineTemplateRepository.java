package com.jobhunter.repository;

import com.jobhunter.domain.PipelineTemplate;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;

public interface PipelineTemplateRepository extends JpaRepository<PipelineTemplate, UUID> {
    Optional<PipelineTemplate> findByIsDefaultTrue();
}
