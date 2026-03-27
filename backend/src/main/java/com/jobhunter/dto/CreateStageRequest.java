package com.jobhunter.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateStageRequest(
    @NotBlank @Size(max = 100) String name,
    @NotNull Integer displayOrder,
    @Size(max = 500) String description
) {}
