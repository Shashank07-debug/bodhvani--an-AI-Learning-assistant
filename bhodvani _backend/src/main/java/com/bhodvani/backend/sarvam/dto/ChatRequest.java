package com.bhodvani.backend.sarvam.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

public record ChatRequest(
        String model,
        List<Message> messages,
        @JsonProperty("max_tokens") int maxTokens,
        @JsonProperty("reasoning_effort") String reasoningEffort) {

    public record Message(String role, String content) {
    }
}