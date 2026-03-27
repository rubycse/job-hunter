package com.jobhunter.dto;

import com.jobhunter.domain.JobType;
import com.jobhunter.domain.WorkMode;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public record CreateJobApplicationRequest(
    @NotBlank @Size(max = 200) String companyName,
    @NotBlank @Size(max = 200) String jobTitle,
    @Size(max = 2000) String jobUrl,
    String jobDescription,
    @Size(max = 200) String location,
    WorkMode workMode,
    JobType jobType,
    @Size(max = 100) String source,
    BigDecimal salaryMin,
    BigDecimal salaryMax,
    @Size(max = 3) String salaryCurrency,
    UUID stageId,
    @Min(1) @Max(5) Integer excitementRating,
    LocalDate nextFollowUpDate,
    LocalDate applicationDeadline,
    LocalDate dateApplied
) {}
