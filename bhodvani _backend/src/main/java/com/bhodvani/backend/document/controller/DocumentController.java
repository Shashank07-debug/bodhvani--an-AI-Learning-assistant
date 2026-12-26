package com.bhodvani.backend.document.controller;

import com.bhodvani.backend.document.dto.DocumentTextResponse;
import com.bhodvani.backend.document.service.DocumentService;
import java.io.IOException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/documents")
public class DocumentController {

    private final DocumentService service;

    public DocumentController(DocumentService service) {
        this.service = service;
    }

    @PostMapping
    public DocumentTextResponse upload(@RequestHeader("X-User-Id") String userId,
                                       @RequestParam("file") MultipartFile file,
                                       @RequestParam("language") String language) throws IOException {
        return service.upload(userId, file, language);
    }

    @GetMapping("/{jobId}")
    public DocumentTextResponse status(@RequestHeader("X-User-Id") String userId,
                                       @PathVariable String jobId) {
        return service.status(userId, jobId);
    }
}