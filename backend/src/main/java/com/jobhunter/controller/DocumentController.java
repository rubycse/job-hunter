package com.jobhunter.controller;

import com.jobhunter.domain.DocumentType;
import com.jobhunter.dto.DocumentDto;
import com.jobhunter.service.DocumentService;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api")
public class DocumentController {

    private final DocumentService documentService;

    public DocumentController(DocumentService documentService) {
        this.documentService = documentService;
    }

    @GetMapping("/applications/{appId}/documents")
    public ResponseEntity<List<DocumentDto>> getDocumentsForApplication(@PathVariable UUID appId) {
        return ResponseEntity.ok(documentService.getDocumentsForApplication(appId));
    }

    @PostMapping("/applications/{appId}/documents")
    public ResponseEntity<DocumentDto> uploadDocument(
            @PathVariable UUID appId,
            @RequestParam("file") MultipartFile file,
            @RequestParam("fileType") DocumentType fileType) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(documentService.uploadDocument(appId, file, fileType));
    }

    @GetMapping("/documents/{docId}/download")
    public ResponseEntity<Resource> downloadDocument(@PathVariable UUID docId) {
        Resource resource = documentService.downloadDocument(docId);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" + resource.getFilename() + "\"")
                .body(resource);
    }

    @DeleteMapping("/documents/{docId}")
    public ResponseEntity<Void> deleteDocument(@PathVariable UUID docId) {
        documentService.deleteDocument(docId);
        return ResponseEntity.noContent().build();
    }
}
