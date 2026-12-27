package com.bhodvani.backend.auth.service;

import com.bhodvani.backend.auth.entity.EmailOtp;
import com.bhodvani.backend.auth.repository.EmailOtpRepository;
import java.security.SecureRandom;
import java.time.Instant;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class OtpService {
    private final EmailOtpRepository otps;
    private final EmailService email;
    private final JwtService jwt;
    private final SecureRandom random = new SecureRandom();
    private final BCryptPasswordEncoder hasher = new BCryptPasswordEncoder();

    public OtpService(EmailOtpRepository otps, EmailService email, JwtService jwt) {
        this.otps = otps;
        this.email = email;
        this.jwt = jwt;
    }

    public void send(String address) {
        String key = address.toLowerCase();
        var old = otps.findById(key);
        if (old.isPresent() && old.get().getSentAt().isAfter(Instant.now().minusSeconds(60))) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS);
        }
        String code = String.format("%06d", random.nextInt(1_000_000));
        otps.save(new EmailOtp(key, hasher.encode(code)));
        email.sendCode(key, code);
    }

    public String verify(String address, String code) {
        String key = address.toLowerCase();
        if (otps.useAttempt(key) == 1) {
            var otp = otps.findById(key).orElseThrow();
            if (otp.getExpiresAt().isAfter(Instant.now())
                    && hasher.matches(code, otp.getCodeHash())) {
                otps.delete(otp);
                return jwt.tokenFor(key);
            }
        }
        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
    }
}
