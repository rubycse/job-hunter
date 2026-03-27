package com.jobhunter.controller;

import com.jobhunter.dto.CreateNoteRequest;
import com.jobhunter.dto.NoteDto;
import com.jobhunter.service.NoteService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api")
public class NoteController {

    private final NoteService noteService;

    public NoteController(NoteService noteService) {
        this.noteService = noteService;
    }

    @GetMapping("/applications/{appId}/notes")
    public ResponseEntity<List<NoteDto>> getNotesForApplication(@PathVariable UUID appId) {
        return ResponseEntity.ok(noteService.getNotesForApplication(appId));
    }

    @PostMapping("/applications/{appId}/notes")
    public ResponseEntity<NoteDto> createNote(
            @PathVariable UUID appId,
            @Valid @RequestBody CreateNoteRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(noteService.createNote(appId, request));
    }

    @PutMapping("/notes/{noteId}")
    public ResponseEntity<NoteDto> updateNote(
            @PathVariable UUID noteId,
            @Valid @RequestBody CreateNoteRequest request) {
        return ResponseEntity.ok(noteService.updateNote(noteId, request));
    }

    @DeleteMapping("/notes/{noteId}")
    public ResponseEntity<Void> deleteNote(@PathVariable UUID noteId) {
        noteService.deleteNote(noteId);
        return ResponseEntity.noContent().build();
    }
}
