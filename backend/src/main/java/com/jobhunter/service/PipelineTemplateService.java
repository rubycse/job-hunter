package com.jobhunter.service;

import com.jobhunter.domain.PipelineTemplate;
import com.jobhunter.domain.Stage;
import com.jobhunter.dto.CreatePipelineTemplateRequest;
import com.jobhunter.dto.CreateStageRequest;
import com.jobhunter.dto.PipelineTemplateDto;
import com.jobhunter.dto.StageDto;
import com.jobhunter.repository.PipelineTemplateRepository;
import com.jobhunter.repository.StageRepository;
import jakarta.transaction.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Comparator;
import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class PipelineTemplateService {

    private final PipelineTemplateRepository pipelineTemplateRepository;
    private final StageRepository stageRepository;

    public PipelineTemplateService(PipelineTemplateRepository pipelineTemplateRepository,
                                   StageRepository stageRepository) {
        this.pipelineTemplateRepository = pipelineTemplateRepository;
        this.stageRepository = stageRepository;
    }

    public List<PipelineTemplateDto> getAllTemplates() {
        return pipelineTemplateRepository.findAll().stream()
                .map(this::toDto)
                .toList();
    }

    public PipelineTemplateDto getTemplate(UUID id) {
        PipelineTemplate template = pipelineTemplateRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Pipeline template not found"));
        return toDto(template);
    }

    public PipelineTemplateDto createTemplate(CreatePipelineTemplateRequest request) {
        PipelineTemplate template = new PipelineTemplate();
        template.setName(request.name());
        template.setIsDefault(request.isDefault() != null ? request.isDefault() : false);

        if (Boolean.TRUE.equals(template.getIsDefault())) {
            clearExistingDefault();
        }

        PipelineTemplate saved = pipelineTemplateRepository.save(template);
        return toDto(saved);
    }

    public PipelineTemplateDto updateTemplate(UUID id, CreatePipelineTemplateRequest request) {
        PipelineTemplate template = pipelineTemplateRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Pipeline template not found"));

        template.setName(request.name());
        if (request.isDefault() != null) {
            if (Boolean.TRUE.equals(request.isDefault())) {
                clearExistingDefault();
            }
            template.setIsDefault(request.isDefault());
        }

        PipelineTemplate saved = pipelineTemplateRepository.save(template);
        return toDto(saved);
    }

    public void deleteTemplate(UUID id) {
        if (!pipelineTemplateRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Pipeline template not found");
        }
        pipelineTemplateRepository.deleteById(id);
    }

    public StageDto addStage(UUID templateId, CreateStageRequest request) {
        PipelineTemplate template = pipelineTemplateRepository.findById(templateId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Pipeline template not found"));

        Stage stage = new Stage();
        stage.setPipelineTemplate(template);
        stage.setName(request.name());
        stage.setDisplayOrder(request.displayOrder());
        stage.setDescription(request.description());

        Stage saved = stageRepository.save(stage);
        return toStageDto(saved);
    }

    public StageDto updateStage(UUID stageId, CreateStageRequest request) {
        Stage stage = stageRepository.findById(stageId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Stage not found"));

        stage.setName(request.name());
        stage.setDisplayOrder(request.displayOrder());
        stage.setDescription(request.description());

        Stage saved = stageRepository.save(stage);
        return toStageDto(saved);
    }

    public void deleteStage(UUID stageId) {
        if (!stageRepository.existsById(stageId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Stage not found");
        }
        stageRepository.deleteById(stageId);
    }

    public List<StageDto> getStages(UUID templateId) {
        if (!pipelineTemplateRepository.existsById(templateId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Pipeline template not found");
        }
        return stageRepository.findByPipelineTemplateIdOrderByDisplayOrderAsc(templateId).stream()
                .map(this::toStageDto)
                .toList();
    }

    private void clearExistingDefault() {
        pipelineTemplateRepository.findByIsDefaultTrue().ifPresent(existing -> {
            existing.setIsDefault(false);
            pipelineTemplateRepository.save(existing);
        });
    }

    private PipelineTemplateDto toDto(PipelineTemplate template) {
        List<StageDto> stageDtos = template.getStages().stream()
                .sorted(Comparator.comparingInt(Stage::getDisplayOrder))
                .map(this::toStageDto)
                .toList();

        return new PipelineTemplateDto(
                template.getId(),
                template.getName(),
                template.getIsDefault(),
                template.getCreatedAt(),
                stageDtos
        );
    }

    private StageDto toStageDto(Stage stage) {
        return new StageDto(
                stage.getId(),
                stage.getName(),
                stage.getDisplayOrder(),
                stage.getDescription()
        );
    }
}
