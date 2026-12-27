package com.bhodvani.backend.auth.dto;

import com.bhodvani.backend.progress.dto.ProgressResponse;
import com.bhodvani.backend.report.dto.ReportResponse;
import java.time.Instant;
import java.util.List;

public record PortfolioResponse(String email, String preferredLanguage,
                                ProgressResponse progress, int conceptsUnderstood, List<Topic> topics) {

    public record Topic(String topic, String language, Instant completedAt,
                        List<ReportResponse.Concept> understood, List<String> toRevisit) {
    }
}