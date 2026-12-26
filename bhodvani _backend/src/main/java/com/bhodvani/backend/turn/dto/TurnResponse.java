package com.bhodvani.backend.turn.dto;

import java.util.UUID;

public record TurnResponse(UUID turnId, int turnNo, String answer, String feedback,
                           String action, String question, String concept, int turnsLeft) {
}