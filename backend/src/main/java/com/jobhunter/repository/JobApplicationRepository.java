package com.jobhunter.repository;

import com.jobhunter.domain.JobApplication;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.UUID;

public interface JobApplicationRepository extends JpaRepository<JobApplication, UUID> {
    List<JobApplication> findByCurrentStageId(UUID stageId);

    @Query("SELECT j FROM JobApplication j WHERE " +
           "LOWER(j.companyName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(j.jobTitle) LIKE LOWER(CONCAT('%', :search, '%'))")
    List<JobApplication> searchByCompanyOrTitle(@Param("search") String search);

    List<JobApplication> findByCurrentStagePipelineTemplateIdOrderByUpdatedAtDesc(UUID pipelineTemplateId);
}
