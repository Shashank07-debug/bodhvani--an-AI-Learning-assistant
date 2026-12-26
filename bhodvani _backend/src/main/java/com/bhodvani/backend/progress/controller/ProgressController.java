package com.bhodvani.backend.progress.controller;

import com.bhodvani.backend.progress.dto.ProgressResponse;
import com.bhodvani.backend.progress.service.ProgressService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/progress")
public class ProgressController {

    private final ProgressService service;

    public ProgressController(ProgressService service) {
        this.service = service;
    }

    @GetMapping
    public ProgressResponse get(@RequestHeader("X-User-Id") String userId) {
        return service.get(userId);
    }
}
