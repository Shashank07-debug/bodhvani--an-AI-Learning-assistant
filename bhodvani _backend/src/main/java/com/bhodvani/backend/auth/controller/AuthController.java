package com.bhodvani.backend.auth.controller;

import com.bhodvani.backend.auth.dto.AuthDtos.*;
import com.bhodvani.backend.auth.service.JwtService;
import com.bhodvani.backend.auth.service.OtpService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final OtpService otp;
    private final JwtService jwt;

    public AuthController(OtpService otp, JwtService jwt) {
        this.otp = otp;
        this.jwt = jwt;
    }

    @PostMapping("/otp/send")
    public void send(@Valid @RequestBody EmailRequest request) {
        otp.send(request.email());
    }

    @PostMapping("/otp/verify")
    public TokenResponse verify(@Valid @RequestBody VerifyRequest request) {
        return new TokenResponse(otp.verify(request.email(), request.code()));
    }

    @PostMapping("/google")
    public TokenResponse google(@Valid @RequestBody GoogleRequest request) {
        return new TokenResponse(jwt.googleLogin(request.idToken()));
    }
}