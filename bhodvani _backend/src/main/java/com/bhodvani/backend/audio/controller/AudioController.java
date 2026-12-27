package com.bhodvani.backend.audio.controller;

import com.bhodvani.backend.audio.dto.SpeakRequest;
import com.bhodvani.backend.audio.service.AudioService;
import com.bhodvani.backend.sarvam.dto.TranscriptResponse;
import java.io.IOException;
import java.util.UUID;

import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/sessions/{sessionId}")
public class AudioController {

    private final AudioService service;

    public AudioController(AudioService service) {
        this.service = service;
    }

    @PostMapping(value = "/transcribe", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public TranscriptResponse transcribe(@RequestHeader("X-User-Id") String userId,
                                         @PathVariable UUID sessionId, @RequestParam("file") MultipartFile file)
            throws IOException {
        return service.transcribe(userId, sessionId, file);
    }

    @PostMapping(value = "/audio", produces = "audio/mpeg")
    public byte[] opening(@RequestHeader("X-User-Id") String userId,
                          @PathVariable UUID sessionId) {
        return service.speakOpening(userId, sessionId);
    }

    @PostMapping(value = "/speak", produces = "audio/mpeg")
    public byte[] speak(@RequestHeader("X-User-Id") String userId,
                        @PathVariable UUID sessionId, @Valid @RequestBody SpeakRequest request) {
        return service.speakStyled(userId, sessionId, request);
    }

    @PostMapping(value = "/turns/{turnId}/audio", produces = "audio/mpeg")
    public byte[] turn(@RequestHeader("X-User-Id") String userId,
                       @PathVariable UUID sessionId, @PathVariable UUID turnId) {
        return service.speakTurn(userId, sessionId, turnId);
    }
}