package com.jobhunter.service;

import com.jobhunter.domain.JobApplication;
import com.jobhunter.domain.Note;
import com.jobhunter.domain.Stage;
import com.jobhunter.dto.CreateNoteRequest;
import com.jobhunter.dto.NoteDto;
import com.jobhunter.dto.StageDto;
import com.jobhunter.repository.JobApplicationRepository;
import com.jobhunter.repository.NoteRepository;
import com.jobhunter.repository.StageRepository;
import jakarta.transaction.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class NoteService {

    private final NoteRepository noteRepository;
    private final JobApplicationRepository jobApplicationRepository;
    private final StageRepository stageRepository;

    public NoteService(NoteRepository noteRepository,
                       JobApplicationRepository jobApplicationRepository,
                       StageRepository stageRepository) {
        this.noteRepository = noteRepository;
        this.jobApplicationRepository = jobApplicationRepository;
        this.stageRepository = stageRepository;
    }

    public List<NoteDto> getNotesForApplication(UUID applicationId) {
        if (!jobApplicationRepository.existsById(applicationId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Job application not found");
        }
        return noteRepository.findByJobApplicationIdOrderByCreatedAtDesc(applicationId).stream()
                .map(this::toDto)
                .toList();
    }

    public NoteDto createNote(UUID applicationId, CreateNoteRequest request) {
        JobApplication application = jobApplicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Job application not found"));

        Note note = new Note();
        note.setJobApplication(application);
        note.setContent(request.content());
        note.setTitle(request.title());
        note.setType(request.type() != null ? request.type() : note.getType());

        if (request.stageId() != null) {
            Stage stage = stageRepository.findById(request.stageId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Stage not found"));
            note.setStage(stage);
        }

        Note saved = noteRepository.save(note);
        return toDto(saved);
    }

    public NoteDto updateNote(UUID noteId, CreateNoteRequest request) {
        Note note = noteRepository.findById(noteId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Note not found"));

        note.setContent(request.content());
        note.setTitle(request.title());
        if (request.type() != null) {
            note.setType(request.type());
        }

        if (request.stageId() != null) {
            Stage stage = stageRepository.findById(request.stageId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Stage not found"));
            note.setStage(stage);
        }

        Note saved = noteRepository.save(note);
        return toDto(saved);
    }

    public void deleteNote(UUID noteId) {
        if (!noteRepository.existsById(noteId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Note not found");
        }
        noteRepository.deleteById(noteId);
    }

    private NoteDto toDto(Note note) {
        StageDto stageDto = null;
        if (note.getStage() != null) {
            Stage stage = note.getStage();
            stageDto = new StageDto(
                    stage.getId(),
                    stage.getName(),
                    stage.getDisplayOrder(),
                    stage.getDescription()
            );
        }

        return new NoteDto(
                note.getId(),
                note.getJobApplication().getId(),
                stageDto,
                note.getType(),
                note.getTitle(),
                note.getContent(),
                note.getCreatedAt(),
                note.getUpdatedAt()
        );
    }
}
