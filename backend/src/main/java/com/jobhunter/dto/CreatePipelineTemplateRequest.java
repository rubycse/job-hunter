package com.jobhunter.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreatePipelineTemplateRequest(
    @NotBlank @Size(max = 100) String name,
    Boolean isDefault
) {}
