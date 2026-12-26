package com.bhodvani.backend.report.controller;

import com.bhodvani.backend.report.dto.ReportResponse;
import com.bhodvani.backend.report.service.ReportService;
import java.util.UUID;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/sessions/{sessionId}")
public class ReportController {

    private final ReportService service;

    public ReportController(ReportService service) {
        this.service = service;
    }

    @PostMapping("/complete")
    public ReportResponse complete(@RequestHeader("X-User-Id") String userId,
                                   @PathVariable UUID sessionId) {
        return service.complete(userId, sessionId);
    }

    @GetMapping("/report")
    public ReportResponse get(@RequestHeader("X-User-Id") String userId,
                              @PathVariable UUID sessionId) {
        return service.get(userId, sessionId);
    }
}