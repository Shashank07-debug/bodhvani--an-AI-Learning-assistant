package com.bhodvani.backend.interview.service;

import com.bhodvani.backend.common.Language;
import com.bhodvani.backend.interview.dto.ExplainRequest;
import com.bhodvani.backend.interview.dto.ExplainResponse;
import com.bhodvani.backend.session.repository.SessionRepository;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ExplainService {

    private final SessionRepository sessions;
    private final InterviewOrchestrator orchestrator;

    public ExplainService(SessionRepository sessions, InterviewOrchestrator orchestrator) {
        this.sessions = sessions;
        this.orchestrator = orchestrator;
    }

    public ExplainResponse explain(String userId, UUID sessionId, ExplainRequest request) {
        var session = sessions.findByIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        String language = Language.fromCode(session.getLanguage()).orElseThrow().label();
        String context = "Mode: " + request.mode()
                + "\nTopic: " + session.getTopic()
                + "\nNotes: " + (session.getNotes() == null ? "" : session.getNotes())
                + "\nQuestion: " + (request.question() == null ? "" : request.question());
        return orchestrator.explain(language, context);
    }
}