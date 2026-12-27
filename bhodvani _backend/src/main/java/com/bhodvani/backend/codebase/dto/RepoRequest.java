package com.bhodvani.backend.codebase.dto;

import jakarta.validation.constraints.*;

public record RepoRequest(
        @NotBlank @Pattern(regexp =
                "https://github\\.com/[A-Za-z0-9-]+/[A-Za-z0-9._-]+/?") String url,
        @NotBlank @Pattern(regexp = "EXPLAIN|DOCS") String mode,
        @NotBlank String language) {
}