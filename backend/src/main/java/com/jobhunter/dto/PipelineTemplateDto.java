package com.jobhunter.dto;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public record PipelineTemplateDto(
    UUID id,
    String name,
    Boolean isDefault,
    LocalDateTime createdAt,
    List<StageDto> stages
) {}
