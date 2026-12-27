package com.bhodvani.backend.auth.dto;

import jakarta.validation.constraints.*;

public final class AuthDtos {
    public record EmailRequest(@NotBlank @Email @Size(max = 254) String email) {}
    public record VerifyRequest(@NotBlank @Email String email,
                                @NotBlank @Pattern(regexp = "\\d{6}") String code) {}
    public record GoogleRequest(@NotBlank String idToken) {}
    public record TokenResponse(String token) {}
    public record ProfileRequest(@NotBlank String preferredLanguage) {}
}