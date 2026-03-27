package com.jobhunter.controller;

import com.jobhunter.dto.CreatePipelineTemplateRequest;
import com.jobhunter.dto.CreateStageRequest;
import com.jobhunter.dto.PipelineTemplateDto;
import com.jobhunter.dto.StageDto;
import com.jobhunter.service.PipelineTemplateService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/pipelines")
public class PipelineTemplateController {

    private final PipelineTemplateService pipelineTemplateService;

    public PipelineTemplateController(PipelineTemplateService pipelineTemplateService) {
        this.pipelineTemplateService = pipelineTemplateService;
    }

    @GetMapping
    public ResponseEntity<List<PipelineTemplateDto>> getAllTemplates() {
        return ResponseEntity.ok(pipelineTemplateService.getAllTemplates());
    }

    @PostMapping
    public ResponseEntity<PipelineTemplateDto> createTemplate(
            @Valid @RequestBody CreatePipelineTemplateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(pipelineTemplateService.createTemplate(request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PipelineTemplateDto> getTemplate(@PathVariable UUID id) {
        return ResponseEntity.ok(pipelineTemplateService.getTemplate(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<PipelineTemplateDto> updateTemplate(
            @PathVariable UUID id,
            @Valid @RequestBody CreatePipelineTemplateRequest request) {
        return ResponseEntity.ok(pipelineTemplateService.updateTemplate(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTemplate(@PathVariable UUID id) {
        pipelineTemplateService.deleteTemplate(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/stages")
    public ResponseEntity<List<StageDto>> getStages(@PathVariable UUID id) {
        return ResponseEntity.ok(pipelineTemplateService.getStages(id));
    }

    @PostMapping("/{id}/stages")
    public ResponseEntity<StageDto> addStage(
            @PathVariable UUID id,
            @Valid @RequestBody CreateStageRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(pipelineTemplateService.addStage(id, request));
    }

    @PutMapping("/stages/{stageId}")
    public ResponseEntity<StageDto> updateStage(
            @PathVariable UUID stageId,
            @Valid @RequestBody CreateStageRequest request) {
        return ResponseEntity.ok(pipelineTemplateService.updateStage(stageId, request));
    }

    @DeleteMapping("/stages/{stageId}")
    public ResponseEntity<Void> deleteStage(@PathVariable UUID stageId) {
        pipelineTemplateService.deleteStage(stageId);
        return ResponseEntity.noContent().build();
    }
}
