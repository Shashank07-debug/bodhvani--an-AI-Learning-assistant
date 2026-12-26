package com.bhodvani.backend.common;

public record ApiError(String code, String message, boolean retryable) {
}