package com.jobhunter.dto;

import com.jobhunter.domain.DocumentType;

import java.time.LocalDateTime;
import java.util.UUID;

public record DocumentDto(
    UUID id,
    UUID jobApplicationId,
    String fileName,
    DocumentType fileType,
    String contentType,
    LocalDateTime uploadedAt
) {}
