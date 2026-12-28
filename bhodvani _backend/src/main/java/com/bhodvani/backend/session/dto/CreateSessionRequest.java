package com.bhodvani.backend.session.dto;

import jakarta.validation.constraints.*;

public record CreateSessionRequest(
        @NotBlank @Size(max = 200) String topic,
        @Size(max = 5000) String notes,
        @NotBlank String language,
        @NotBlank @Pattern(regexp = "BEGINNER|INTERMEDIATE|ADVANCED") String level,
        @Pattern(regexp = "TUTOR|TEACH") String mode,
        @Min(3) @Max(12) int maxTurns) {
}