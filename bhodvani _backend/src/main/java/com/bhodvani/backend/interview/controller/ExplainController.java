package com.bhodvani.backend.interview.controller;

import com.bhodvani.backend.interview.dto.ExplainRequest;
import com.bhodvani.backend.interview.dto.ExplainResponse;
import com.bhodvani.backend.interview.service.ExplainService;
import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.web.bind.annotation.*;

@RestController
public class ExplainController {

    private final ExplainService service;

    public ExplainController(ExplainService service) {
        this.service = service;
    }

    @PostMapping("/api/sessions/{sessionId}/explain")
    public ExplainResponse explain(@RequestHeader("X-User-Id") String userId,
                                   @PathVariable UUID sessionId, @Valid @RequestBody ExplainRequest request) {
        return service.explain(userId, sessionId, request);
    }
}