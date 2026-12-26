package com.bhodvani.backend.document.service;

import com.bhodvani.backend.common.Language;
import com.bhodvani.backend.document.dto.DocumentTextResponse;
import com.bhodvani.backend.sarvam.service.SarvamDocumentClient;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
public class DocumentService {

    private final SarvamDocumentClient client;
    private final Map<String, String> owners = new ConcurrentHashMap<>();

    public DocumentService(SarvamDocumentClient client) {
        this.client = client;
    }

    public DocumentTextResponse upload(String userId, MultipartFile file, String language)
            throws IOException {
        String name = file.getOriginalFilename() == null
                ? "" : file.getOriginalFilename().toLowerCase();
        if (file.isEmpty() || Language.fromCode(language).isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }
        if (name.matches(".*\\.(txt|md)")) {
            return new DocumentTextResponse(null, "completed",
                    limit(new String(file.getBytes(), StandardCharsets.UTF_8)));
        }
        if (!name.matches(".*\\.(pdf|docx|png|jpg|jpeg)")) {
            throw new ResponseStatusException(HttpStatus.UNSUPPORTED_MEDIA_TYPE);
        }
        String jobId = client.submit(file.getBytes(), name, language);
        owners.put(jobId, userId);
        return new DocumentTextResponse(jobId, "pending", null);
    }

    public DocumentTextResponse status(String userId, String jobId) {
        if (!userId.equals(owners.get(jobId))) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
        String status = client.status(jobId);
        boolean done = status.equals("completed") || status.equals("partially_completed");
        return new DocumentTextResponse(jobId, status,
                done ? limit(client.markdown(jobId)) : null);
    }

    private String limit(String text) {
        return text.substring(0, Math.min(text.length(), 12000));
    }
}