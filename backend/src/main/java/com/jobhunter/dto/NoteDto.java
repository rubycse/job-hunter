package com.jobhunter.dto;

import com.jobhunter.domain.NoteType;

import java.time.LocalDateTime;
import java.util.UUID;

public record NoteDto(
    UUID id,
    UUID jobApplicationId,
    StageDto stage,
    NoteType type,
    String title,
    String content,
    LocalDateTime createdAt,
    LocalDateTime updatedAt
) {}
