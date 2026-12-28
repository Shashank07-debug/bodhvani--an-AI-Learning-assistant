package com.bhodvani.backend.auth.controller;

import com.bhodvani.backend.auth.dto.AuthDtos.*;
import com.bhodvani.backend.auth.service.JwtService;
import com.bhodvani.backend.auth.service.OtpService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final OtpService otp;
    private final JwtService jwt;

    @Value("${app.otp-enabled}")
    private boolean otpEnabled;

    public AuthController(OtpService otp, JwtService jwt) {
        this.otp = otp;
        this.jwt = jwt;
    }

    @PostMapping("/otp/send")
    public void send(@Valid @RequestBody EmailRequest request) {
        if (!otpEnabled) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        otp.send(request.email());
    }

    @PostMapping("/otp/verify")
    public TokenResponse verify(@Valid @RequestBody VerifyRequest request) {
        if (!otpEnabled) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        return new TokenResponse(otp.verify(request.email(), request.code()));
    }

    @PostMapping("/google")
    public TokenResponse google(@Valid @RequestBody GoogleRequest request) {
        return new TokenResponse(jwt.googleLogin(request.idToken()));
    }
}