package com.bhodvani.backend.session.dto;

import jakarta.validation.constraints.NotBlank;

public record LanguageRequest(@NotBlank String language) {
}