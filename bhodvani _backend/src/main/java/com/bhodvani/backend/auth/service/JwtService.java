package com.bhodvani.backend.auth.service;

import com.bhodvani.backend.auth.entity.Profile;
import com.bhodvani.backend.auth.repository.ProfileRepository;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.List;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class JwtService {
    private final ProfileRepository profiles;
    private final JwtEncoder encoder;
    private final String googleClientId;
    private final JwtDecoder google = NimbusJwtDecoder
            .withJwkSetUri("https://www.googleapis.com/oauth2/v3/certs").build();

    public JwtService(ProfileRepository profiles,
                      @Value("${app.jwt-secret}") String secret,
                      @Value("${app.google-client-id}") String googleClientId) {
        this.profiles = profiles;
        this.googleClientId = googleClientId;
        this.encoder = NimbusJwtEncoder.withSecretKey(new SecretKeySpec(
                secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256")).build();
    }

    public String tokenFor(String email) {
        String address = email.toLowerCase();
        var profile = profiles.findByEmail(address)
                .orElseGet(() -> profiles.save(new Profile(address)));
        var claims = JwtClaimsSet.builder()
                .subject(profile.getId().toString())
                .issuedAt(Instant.now())
                .expiresAt(Instant.now().plusSeconds(7 * 24 * 3600))
                .build();
        var header = JwsHeader.with(MacAlgorithm.HS256).build();
        return encoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
    }

    public String googleLogin(String idToken) {
        try {
            Jwt jwt = google.decode(idToken);
            String issuer = jwt.getClaimAsString("iss");
            List<String> audience = jwt.getAudience();
            if (audience.contains(googleClientId)
                    && ("https://accounts.google.com".equals(issuer)
                    || "accounts.google.com".equals(issuer))
                    && Boolean.TRUE.equals(jwt.getClaimAsBoolean("email_verified"))) {
                return tokenFor(jwt.getClaimAsString("email"));
            }
        } catch (JwtException e) {
            // handled below
        }
        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
    }
}