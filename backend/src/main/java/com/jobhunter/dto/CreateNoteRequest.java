package com.jobhunter.dto;

import com.jobhunter.domain.NoteType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.UUID;

public record CreateNoteRequest(
    UUID stageId,
    NoteType type,
    @Size(max = 200) String title,
    @NotBlank String content
) {}
