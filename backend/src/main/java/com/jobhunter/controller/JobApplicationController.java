package com.jobhunter.controller;

import com.jobhunter.dto.CreateJobApplicationRequest;
import com.jobhunter.dto.JobApplicationDto;
import com.jobhunter.dto.StageTransitionRequest;
import com.jobhunter.dto.UpdateJobApplicationRequest;
import com.jobhunter.service.JobApplicationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/applications")
public class JobApplicationController {

    private final JobApplicationService jobApplicationService;

    public JobApplicationController(JobApplicationService jobApplicationService) {
        this.jobApplicationService = jobApplicationService;
    }

    @GetMapping
    public ResponseEntity<List<JobApplicationDto>> getAllApplications(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) UUID stageId) {
        return ResponseEntity.ok(jobApplicationService.getAllApplications(search, stageId));
    }

    @PostMapping
    public ResponseEntity<JobApplicationDto> createApplication(
            @Valid @RequestBody CreateJobApplicationRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(jobApplicationService.createApplication(request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<JobApplicationDto> getApplication(@PathVariable UUID id) {
        return ResponseEntity.ok(jobApplicationService.getApplication(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<JobApplicationDto> updateApplication(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateJobApplicationRequest request) {
        return ResponseEntity.ok(jobApplicationService.updateApplication(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteApplication(@PathVariable UUID id) {
        jobApplicationService.deleteApplication(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/stage")
    public ResponseEntity<JobApplicationDto> changeStage(
            @PathVariable UUID id,
            @Valid @RequestBody StageTransitionRequest request) {
        return ResponseEntity.ok(jobApplicationService.changeStage(id, request));
    }
}
