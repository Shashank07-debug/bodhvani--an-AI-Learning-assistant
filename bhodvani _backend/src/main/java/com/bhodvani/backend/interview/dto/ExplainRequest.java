package com.bhodvani.backend.interview.dto;

import jakarta.validation.constraints.*;

public record ExplainRequest(
        @NotBlank @Pattern(regexp = "EXPLAIN|SUMMARIZE|STUDY_PLAN|STORY|ANALOGY") String mode,
        @Size(max = 1000) String question) {
}