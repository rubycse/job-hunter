package com.jobhunter.dto;

import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record StageTransitionRequest(
    @NotNull UUID stageId
) {}
