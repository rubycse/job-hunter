package com.jobhunter.service;

import com.jobhunter.domain.JobApplication;
import com.jobhunter.domain.Stage;
import com.jobhunter.dto.*;
import com.jobhunter.repository.JobApplicationRepository;
import com.jobhunter.repository.PipelineTemplateRepository;
import com.jobhunter.repository.StageRepository;
import jakarta.transaction.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class JobApplicationService {

    private final JobApplicationRepository jobApplicationRepository;
    private final StageRepository stageRepository;
    private final PipelineTemplateRepository pipelineTemplateRepository;

    public JobApplicationService(JobApplicationRepository jobApplicationRepository,
                                 StageRepository stageRepository,
                                 PipelineTemplateRepository pipelineTemplateRepository) {
        this.jobApplicationRepository = jobApplicationRepository;
        this.stageRepository = stageRepository;
        this.pipelineTemplateRepository = pipelineTemplateRepository;
    }

    public List<JobApplicationDto> getAllApplications(String search, UUID stageId) {
        List<JobApplication> applications;

        if (search != null && !search.isBlank()) {
            applications = jobApplicationRepository.searchByCompanyOrTitle(search);
        } else if (stageId != null) {
            applications = jobApplicationRepository.findByCurrentStageId(stageId);
        } else {
            applications = jobApplicationRepository.findAll();
        }

        return applications.stream()
                .map(this::toDto)
                .toList();
    }

    public JobApplicationDto getApplication(UUID id) {
        JobApplication application = jobApplicationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Job application not found"));
        return toDto(application);
    }

    public JobApplicationDto createApplication(CreateJobApplicationRequest request) {
        JobApplication application = new JobApplication();
        application.setCompanyName(request.companyName());
        application.setJobTitle(request.jobTitle());
        application.setJobUrl(request.jobUrl());
        application.setJobDescription(request.jobDescription());
        application.setLocation(request.location());
        application.setWorkMode(request.workMode());
        application.setJobType(request.jobType());
        application.setSource(request.source());
        application.setSalaryMin(request.salaryMin());
        application.setSalaryMax(request.salaryMax());
        application.setSalaryCurrency(request.salaryCurrency());
        application.setExcitementRating(request.excitementRating());
        application.setNextFollowUpDate(request.nextFollowUpDate());
        application.setApplicationDeadline(request.applicationDeadline());
        application.setDateApplied(request.dateApplied());

        Stage stage;
        if (request.stageId() != null) {
            stage = stageRepository.findById(request.stageId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Stage not found"));
        } else {
            stage = getDefaultFirstStage();
        }
        application.setCurrentStage(stage);

        JobApplication saved = jobApplicationRepository.save(application);
        return toDto(saved);
    }

    public JobApplicationDto updateApplication(UUID id, UpdateJobApplicationRequest request) {
        JobApplication application = jobApplicationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Job application not found"));

        if (request.companyName() != null) application.setCompanyName(request.companyName());
        if (request.jobTitle() != null) application.setJobTitle(request.jobTitle());
        if (request.jobUrl() != null) application.setJobUrl(request.jobUrl());
        if (request.jobDescription() != null) application.setJobDescription(request.jobDescription());
        if (request.location() != null) application.setLocation(request.location());
        if (request.workMode() != null) application.setWorkMode(request.workMode());
        if (request.jobType() != null) application.setJobType(request.jobType());
        if (request.source() != null) application.setSource(request.source());
        if (request.salaryMin() != null) application.setSalaryMin(request.salaryMin());
        if (request.salaryMax() != null) application.setSalaryMax(request.salaryMax());
        if (request.salaryCurrency() != null) application.setSalaryCurrency(request.salaryCurrency());
        if (request.excitementRating() != null) application.setExcitementRating(request.excitementRating());
        if (request.nextFollowUpDate() != null) application.setNextFollowUpDate(request.nextFollowUpDate());
        if (request.applicationDeadline() != null) application.setApplicationDeadline(request.applicationDeadline());
        if (request.dateApplied() != null) application.setDateApplied(request.dateApplied());

        JobApplication saved = jobApplicationRepository.save(application);
        return toDto(saved);
    }

    public void deleteApplication(UUID id) {
        if (!jobApplicationRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Job application not found");
        }
        jobApplicationRepository.deleteById(id);
    }

    public JobApplicationDto changeStage(UUID id, StageTransitionRequest request) {
        JobApplication application = jobApplicationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Job application not found"));

        Stage stage = stageRepository.findById(request.stageId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Stage not found"));

        application.setCurrentStage(stage);
        JobApplication saved = jobApplicationRepository.save(application);
        return toDto(saved);
    }

    private Stage getDefaultFirstStage() {
        return pipelineTemplateRepository.findByIsDefaultTrue()
                .map(template -> {
                    List<Stage> stages = stageRepository.findByPipelineTemplateIdOrderByDisplayOrderAsc(template.getId());
                    if (stages.isEmpty()) {
                        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Default pipeline has no stages");
                    }
                    return stages.get(0);
                })
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "No default pipeline template found"));
    }

    private JobApplicationDto toDto(JobApplication app) {
        Stage currentStage = app.getCurrentStage();
        StageDto stageDto = new StageDto(
                currentStage.getId(),
                currentStage.getName(),
                currentStage.getDisplayOrder(),
                currentStage.getDescription()
        );

        return new JobApplicationDto(
                app.getId(),
                app.getCompanyName(),
                app.getJobTitle(),
                app.getJobUrl(),
                app.getJobDescription(),
                app.getLocation(),
                app.getWorkMode(),
                app.getJobType(),
                app.getSource(),
                app.getSalaryMin(),
                app.getSalaryMax(),
                app.getSalaryCurrency(),
                stageDto,
                app.getExcitementRating(),
                app.getNextFollowUpDate(),
                app.getApplicationDeadline(),
                app.getDateApplied(),
                app.getCreatedAt(),
                app.getUpdatedAt()
        );
    }
}
