package com.bhodvani.backend.auth.controller;

import com.bhodvani.backend.auth.dto.AuthDtos.ProfileRequest;
import com.bhodvani.backend.auth.entity.Profile;
import com.bhodvani.backend.auth.repository.ProfileRepository;
import com.bhodvani.backend.common.Language;
import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {
    private final ProfileRepository profiles;

    public ProfileController(ProfileRepository profiles) { this.profiles = profiles; }

    @GetMapping
    public Profile get(@RequestHeader("X-User-Id") String userId) {
        return profiles.findById(UUID.fromString(userId))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    @PatchMapping
    public Profile update(@RequestHeader("X-User-Id") String userId,
                          @Valid @RequestBody ProfileRequest request) {
        if (Language.fromCode(request.preferredLanguage()).isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }
        Profile profile = get(userId);
        profile.setPreferredLanguage(request.preferredLanguage());
        return profiles.save(profile);
    }
}