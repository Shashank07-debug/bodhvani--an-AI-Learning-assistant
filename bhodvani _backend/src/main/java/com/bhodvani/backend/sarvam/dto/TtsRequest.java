package com.bhodvani.backend.sarvam.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public record TtsRequest(String text,
                         @JsonProperty("language_code") String languageCode,
                         String model,
                         String speaker,
                         @JsonProperty("output_audio_codec") String codec) {
}