package com.bhodvani.backend.report.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record ReportResponse(UUID sessionId, List<Concept> concepts,
                             List<String> recallQuestions, String nextTopic, Instant createdAt) {

    public record Concept(String name, String state, String evidence) {
    }
}