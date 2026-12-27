package com.bhodvani.backend.audio.dto;

import jakarta.validation.constraints.*;

public record SpeakRequest(@NotBlank @Size(max = 2500) String text,
                           @NotBlank @Pattern(regexp = "TEACHER|STORY|KIDS") String style) {
}