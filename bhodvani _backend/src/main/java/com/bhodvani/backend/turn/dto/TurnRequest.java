package com.bhodvani.backend.turn.dto;

import jakarta.validation.constraints.*;

public record TurnRequest(
        @NotBlank @Size(max = 100) String clientTurnId,
        @Size(max = 2000) String answer,
        @NotBlank @Pattern(regexp = "ANSWER|HINT|DONT_KNOW") String kind) {
}