package com.jobhunter.repository;

import com.jobhunter.domain.Stage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface StageRepository extends JpaRepository<Stage, UUID> {
    List<Stage> findByPipelineTemplateIdOrderByDisplayOrderAsc(UUID pipelineTemplateId);
    int countByPipelineTemplateId(UUID pipelineTemplateId);
}
