package com.bhodvani.backend.review.dto;

import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.UUID;

public final class ReviewDtos {
    public record Due(UUID sessionId, String topic, String concept, String language,
                      int stage) {}
    public record QuestionRequest(@NotNull UUID sessionId, @NotBlank String concept) {}
    public record QuestionResponse(String question) {}
    public record AnswerRequest(@NotNull UUID sessionId, @NotBlank String concept,
                                @NotBlank @Size(max = 1000) String question,
                                @NotBlank @Size(max = 2000) String answer) {}
    public record Result(boolean correct, String feedback, boolean mastered,
                         Instant nextDueAt) {}
}