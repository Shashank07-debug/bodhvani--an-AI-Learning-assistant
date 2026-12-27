package com.bhodvani.backend.codebase.dto;

public record RepoResponse(String jobId, String status, String markdown,
                           int filesRead, int filesSkipped) {
}