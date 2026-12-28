package com.bhodvani.backend.session.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record SessionResponse(UUID id, String topic, String language, String level,
                              int maxTurns, String status, String openingQuestion, List<String> concepts,
                              Instant createdAt, String mode) {
}