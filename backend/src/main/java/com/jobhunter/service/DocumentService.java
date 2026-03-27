package com.jobhunter.service;

import com.jobhunter.config.FileStorageConfig;
import com.jobhunter.domain.Document;
import com.jobhunter.domain.DocumentType;
import com.jobhunter.domain.JobApplication;
import com.jobhunter.dto.DocumentDto;
import com.jobhunter.repository.DocumentRepository;
import com.jobhunter.repository.JobApplicationRepository;
import jakarta.transaction.Transactional;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class DocumentService {

    private final DocumentRepository documentRepository;
    private final JobApplicationRepository jobApplicationRepository;
    private final FileStorageConfig fileStorageConfig;

    public DocumentService(DocumentRepository documentRepository,
                           JobApplicationRepository jobApplicationRepository,
                           FileStorageConfig fileStorageConfig) {
        this.documentRepository = documentRepository;
        this.jobApplicationRepository = jobApplicationRepository;
        this.fileStorageConfig = fileStorageConfig;
    }

    public List<DocumentDto> getDocumentsForApplication(UUID applicationId) {
        if (!jobApplicationRepository.existsById(applicationId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Job application not found");
        }
        return documentRepository.findByJobApplicationIdOrderByUploadedAtDesc(applicationId).stream()
                .map(this::toDto)
                .toList();
    }

    public DocumentDto uploadDocument(UUID applicationId, MultipartFile file, DocumentType fileType) {
        JobApplication application = jobApplicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Job application not found"));

        try {
            Path appDir = fileStorageConfig.getUploadPath().resolve(applicationId.toString());
            Files.createDirectories(appDir);

            String originalFilename = file.getOriginalFilename();
            if (originalFilename == null || originalFilename.isBlank()) {
                originalFilename = "upload";
            }

            String storedFileName = UUID.randomUUID() + "_" + originalFilename;
            Path targetPath = appDir.resolve(storedFileName);
            Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);

            Document document = new Document();
            document.setJobApplication(application);
            document.setFileName(originalFilename);
            document.setFileType(fileType);
            document.setContentType(file.getContentType());
            document.setStoragePath(targetPath.toString());

            Document saved = documentRepository.save(document);
            return toDto(saved);
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to store file");
        }
    }

    public Resource downloadDocument(UUID documentId) {
        Document document = documentRepository.findById(documentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Document not found"));

        try {
            Path filePath = Path.of(document.getStoragePath());
            Resource resource = new UrlResource(filePath.toUri());

            if (!resource.exists() || !resource.isReadable()) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "File not found on disk");
            }

            return resource;
        } catch (MalformedURLException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Could not read file");
        }
    }

    public void deleteDocument(UUID documentId) {
        Document document = documentRepository.findById(documentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Document not found"));

        try {
            Path filePath = Path.of(document.getStoragePath());
            Files.deleteIfExists(filePath);
        } catch (IOException e) {
            // Log but continue with DB deletion
        }

        documentRepository.delete(document);
    }

    private DocumentDto toDto(Document document) {
        return new DocumentDto(
                document.getId(),
                document.getJobApplication().getId(),
                document.getFileName(),
                document.getFileType(),
                document.getContentType(),
                document.getUploadedAt()
        );
    }
}
