package com.jobhunter.dto;

import java.util.UUID;

public record StageDto(
    UUID id,
    String name,
    Integer displayOrder,
    String description
) {}
