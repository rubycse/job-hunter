package com.jobhunter.dto;

import com.jobhunter.domain.JobType;
import com.jobhunter.domain.WorkMode;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

public record JobApplicationDto(
    UUID id,
    String companyName,
    String jobTitle,
    String jobUrl,
    String jobDescription,
    String location,
    WorkMode workMode,
    JobType jobType,
    String source,
    BigDecimal salaryMin,
    BigDecimal salaryMax,
    String salaryCurrency,
    StageDto currentStage,
    Integer excitementRating,
    LocalDate nextFollowUpDate,
    LocalDate applicationDeadline,
    LocalDate dateApplied,
    LocalDateTime createdAt,
    LocalDateTime updatedAt
) {}
