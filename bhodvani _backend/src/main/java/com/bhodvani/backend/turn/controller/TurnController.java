package com.bhodvani.backend.turn.controller;

import com.bhodvani.backend.turn.dto.TurnRequest;
import com.bhodvani.backend.turn.dto.TurnResponse;
import com.bhodvani.backend.turn.service.TurnService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/sessions/{sessionId}/turns")
public class TurnController {

    private final TurnService service;

    public TurnController(TurnService service) {
        this.service = service;
    }

    @PostMapping
    public TurnResponse submit(@RequestHeader("X-User-Id") String userId,
                               @PathVariable UUID sessionId, @Valid @RequestBody TurnRequest request) {
        return service.submit(userId, sessionId, request);
    }

    @GetMapping
    public List<TurnResponse> list(@RequestHeader("X-User-Id") String userId,
                                   @PathVariable UUID sessionId) {
        return service.list(userId, sessionId);
    }
}