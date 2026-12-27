package com.bhodvani.backend.codebase.controller;

import com.bhodvani.backend.codebase.dto.RepoRequest;
import com.bhodvani.backend.codebase.dto.RepoResponse;
import com.bhodvani.backend.codebase.service.RepoService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/codebase")
public class RepoController {

    private final RepoService service;

    public RepoController(RepoService service) {
        this.service = service;
    }

    @PostMapping
    public RepoResponse start(@RequestHeader("X-User-Id") String userId,
                              @Valid @RequestBody RepoRequest request) {
        return service.start(userId, request);
    }

    @GetMapping("/{jobId}")
    public RepoResponse get(@RequestHeader("X-User-Id") String userId,
                            @PathVariable String jobId) {
        return service.get(userId, jobId);
    }
}