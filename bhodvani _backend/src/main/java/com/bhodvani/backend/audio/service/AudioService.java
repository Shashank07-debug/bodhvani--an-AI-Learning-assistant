package com.bhodvani.backend.audio.service;

import com.bhodvani.backend.audio.dto.SpeakRequest;
import com.bhodvani.backend.interview.service.InterviewOrchestrator;
import com.bhodvani.backend.sarvam.dto.TranscriptResponse;
import com.bhodvani.backend.sarvam.service.SarvamSttClient;
import com.bhodvani.backend.sarvam.service.SarvamTtsClient;
import com.bhodvani.backend.session.entity.LearningSession;
import com.bhodvani.backend.session.repository.SessionRepository;
import com.bhodvani.backend.turn.repository.TurnRepository;
import java.io.IOException;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AudioService {

    private final SessionRepository sessions;
    private final TurnRepository turns;
    private final InterviewOrchestrator orchestrator;
    private final SarvamSttClient stt;
    private final SarvamTtsClient tts;
    private final Map<UUID, byte[]> cache = new ConcurrentHashMap<>();

    public AudioService(SessionRepository sessions, TurnRepository turns,
                        InterviewOrchestrator orchestrator, SarvamSttClient stt, SarvamTtsClient tts) {
        this.sessions = sessions;
        this.turns = turns;
        this.orchestrator = orchestrator;
        this.stt = stt;
        this.tts = tts;
    }

    public TranscriptResponse transcribe(String userId, UUID sessionId, MultipartFile file)
            throws IOException {
        LearningSession session = find(userId, sessionId);
        String type = file.getContentType();
        if (file.isEmpty() || type == null
                || !(type.startsWith("audio/") || type.startsWith("video/webm"))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }
        return stt.transcribe(file.getBytes(), file.getOriginalFilename(),
                type.split(";")[0], session.getLanguage());
    }

    public byte[] speakOpening(String userId, UUID sessionId) {
        LearningSession session = find(userId, sessionId);
        var plan = orchestrator.readPlan(session.getPlan());
        return cached(sessionId, plan.openingQuestion(), session.getLanguage());
    }

    public byte[] speakTurn(String userId, UUID sessionId, UUID turnId) {
        LearningSession session = find(userId, sessionId);
        var turn = turns.findBySessionIdOrderByTurnNo(sessionId).stream()
                .filter(t -> t.getId().equals(turnId))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        String text = turn.getNextQuestion() == null
                ? turn.getFeedback()
                : turn.getFeedback() + " " + turn.getNextQuestion();
        return cached(turnId, text, session.getLanguage());
    }

    private byte[] cached(UUID key, String text, String language) {
        byte[] audio = cache.get(key);
        if (audio == null) {
            audio = tts.speak(text.substring(0, Math.min(text.length(), 2500)), language);
            if (cache.size() >= 200) {
                cache.clear();
            }
            cache.put(key, audio);
        }
        return audio;
    }

    public byte[] speakStyled(String userId, UUID sessionId, SpeakRequest request) {
        String language = find(userId, sessionId).getLanguage();
        boolean hindi = language.equals("hi-IN");
        String speaker = switch (request.style()) {
            case "STORY" -> hindi ? "shubh_hi_stories_mixed" : "chandrika_en_stories";
            case "KIDS" -> hindi ? "chhavi_hi_kids" : "nupur_en_kids";
            default -> hindi ? "ritu_hi_edtech" : "payal_en_edtech";
        };
        UUID key = UUID.nameUUIDFromBytes((language + speaker + request.text()).getBytes());
        if (cache.size() >= 200) cache.clear();
        return cache.computeIfAbsent(key,
                k -> tts.speak(request.text(), language, speaker));
    }

    private LearningSession find(String userId, UUID sessionId) {
        return sessions.findByIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }
}