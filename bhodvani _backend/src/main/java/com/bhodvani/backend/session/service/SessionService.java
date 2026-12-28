package com.bhodvani.backend.session.service;

import com.bhodvani.backend.common.Language;
import com.bhodvani.backend.interview.service.InterviewOrchestrator;
import com.bhodvani.backend.session.dto.CreateSessionRequest;
import com.bhodvani.backend.session.dto.SessionResponse;
import com.bhodvani.backend.session.entity.LearningSession;
import com.bhodvani.backend.session.repository.SessionRepository;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class SessionService {

    private final SessionRepository repository;
    private final InterviewOrchestrator orchestrator;

    public SessionService(SessionRepository repository, InterviewOrchestrator orchestrator) {
        this.repository = repository;
        this.orchestrator = orchestrator;
    }

    public SessionResponse create(String userId, CreateSessionRequest request) {
        Language language = Language.fromCode(request.language())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST));
        var plan = orchestrator.createPlan(request.topic(), request.notes(),
                language.label(), request.level(), request.mode());
        var session = new LearningSession(userId, request.topic(), request.notes(),
                request.language(), request.level(), request.maxTurns(),
                orchestrator.writePlan(plan));
        var today = LocalDate.now(ZoneId.of("Asia/Kolkata"));
        var startOfDay = today.atStartOfDay(ZoneId.of("Asia/Kolkata")).toInstant();
        if (repository.countByUserIdAndCreatedAtAfter(userId, startOfDay) >= 20) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS);
        }
        return toResponse(repository.save(session));
    }

    public List<SessionResponse> list(String userId) {
        return repository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::toResponse).toList();
    }

    public SessionResponse get(String userId, UUID id) {
        return toResponse(find(userId, id));
    }

    public void delete(String userId, UUID id) {
        repository.delete(find(userId, id));
    }

    public SessionResponse changeLanguage(String userId, UUID id, String language) {
        if (Language.fromCode(language).isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }
        LearningSession session = find(userId, id);
        if (!session.getStatus().equals("ACTIVE")) {
            throw new ResponseStatusException(HttpStatus.CONFLICT);
        }
        session.changeLanguage(language);
        return toResponse(repository.save(session));
    }
    private LearningSession find(String userId, UUID id) {
        return repository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    private SessionResponse toResponse(LearningSession s) {
        var plan = orchestrator.readPlan(s.getPlan());
        return new SessionResponse(s.getId(), s.getTopic(), s.getLanguage(), s.getLevel(),
                s.getMaxTurns(), s.getStatus(), plan.openingQuestion(), plan.concepts(),
                s.getCreatedAt(), plan.mode() == null ? "TUTOR" : plan.mode());
    }
}