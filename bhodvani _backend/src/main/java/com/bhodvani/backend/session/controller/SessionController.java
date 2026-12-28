package com.bhodvani.backend.session.controller;

import com.bhodvani.backend.session.dto.CreateSessionRequest;
import com.bhodvani.backend.session.dto.LanguageRequest;
import com.bhodvani.backend.session.dto.SessionResponse;
import com.bhodvani.backend.session.service.SessionService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/sessions")
public class SessionController {

    private final SessionService service;

    public SessionController(SessionService service) {
        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SessionResponse create(@RequestHeader("X-User-Id") String userId,
                                  @Valid @RequestBody CreateSessionRequest request) {
        return service.create(userId, request);
    }

    @GetMapping
    public List<SessionResponse> list(@RequestHeader("X-User-Id") String userId) {
        return service.list(userId);
    }

    @GetMapping("/{id}")
    public SessionResponse get(@RequestHeader("X-User-Id") String userId,
                               @PathVariable UUID id) {
        return service.get(userId, id);
    }

    @PatchMapping("/{id}/language")
    public SessionResponse changeLanguage(@RequestHeader("X-User-Id") String userId,
                                          @PathVariable UUID id, @Valid @RequestBody LanguageRequest request) {
        return service.changeLanguage(userId, id, request.language());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@RequestHeader("X-User-Id") String userId, @PathVariable UUID id) {
        service.delete(userId, id);
    }
}