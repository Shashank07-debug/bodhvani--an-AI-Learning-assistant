package com.bhodvani.backend.report.service;

import com.bhodvani.backend.common.Language;
import com.bhodvani.backend.interview.service.InterviewOrchestrator;
import com.bhodvani.backend.report.dto.ReportResponse;
import com.bhodvani.backend.report.entity.LearningReport;
import com.bhodvani.backend.report.repository.ReportRepository;
import com.bhodvani.backend.session.entity.LearningSession;
import com.bhodvani.backend.session.repository.SessionRepository;
import com.bhodvani.backend.turn.entity.SessionTurn;
import com.bhodvani.backend.turn.repository.TurnRepository;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.ObjectMapper;

@Service
public class ReportService {

    private final SessionRepository sessions;
    private final TurnRepository turns;
    private final ReportRepository reports;
    private final InterviewOrchestrator orchestrator;
    private final ObjectMapper mapper;
    private final TransactionTemplate transaction;

    public ReportService(SessionRepository sessions, TurnRepository turns,
                         ReportRepository reports, InterviewOrchestrator orchestrator,
                         ObjectMapper mapper, TransactionTemplate transaction) {
        this.sessions = sessions;
        this.turns = turns;
        this.reports = reports;
        this.orchestrator = orchestrator;
        this.mapper = mapper;
        this.transaction = transaction;
    }

    public ReportResponse complete(String userId, UUID sessionId) {
        LearningSession session = find(userId, sessionId);
        var existing = reports.findBySessionId(sessionId);
        if (existing.isPresent()) {
            return toResponse(existing.get());
        }

        List<SessionTurn> history = turns.findBySessionIdOrderByTurnNo(sessionId);
        List<String> answers = history.stream()
                .filter(t -> t.getKind().equals("ANSWER"))
                .map(t -> normalize(t.getAnswer()))
                .toList();
        if (answers.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT);
        }

        var plan = orchestrator.readPlan(session.getPlan());
        var context = new StringBuilder("Topic: " + session.getTopic()
                + "\nConcepts: " + plan.concepts());
        for (SessionTurn t : history) {
            context.append("\nQ: ").append(t.getQuestion())
                    .append("\nA (").append(t.getKind()).append("): ").append(t.getAnswer());
        }
        Language language = Language.fromCode(session.getLanguage()).orElseThrow();
        var draft = orchestrator.report(language.label(), context.toString());

        // One entry per planned concept; no real quote means REVISIT
        List<ReportResponse.Concept> concepts = plan.concepts().stream().map(name -> {
            var match = draft.concepts().stream()
                    .filter(c -> name.equalsIgnoreCase(c.name()))
                    .findFirst().orElse(null);
            boolean proven = match != null && match.evidence() != null
                    && !match.evidence().isBlank()
                    && answers.stream()
                    .anyMatch(a -> a.contains(normalize(match.evidence())))
                    && ("UNDERSTOOD".equals(match.state())
                    || "TAKING_SHAPE".equals(match.state()));
            return proven
                    ? new ReportResponse.Concept(name, match.state(), match.evidence())
                    : new ReportResponse.Concept(name, "REVISIT", null);
        }).toList();

        var report = new LearningReport(sessionId,
                mapper.writeValueAsString(concepts),
                mapper.writeValueAsString(draft.recallQuestions()),
                draft.nextTopic());
        return toResponse(transaction.execute(status -> {
            session.complete();
            sessions.save(session);
            return reports.save(report);
        }));
    }

    public ReportResponse get(String userId, UUID sessionId) {
        find(userId, sessionId);
        return reports.findBySessionId(sessionId)
                .map(this::toResponse)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    private LearningSession find(String userId, UUID sessionId) {
        return sessions.findByIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    private String normalize(String text) {
        return text == null ? "" : text.toLowerCase().replaceAll("\\s+", " ").trim();
    }

    private ReportResponse toResponse(LearningReport r) {
        return new ReportResponse(r.getSessionId(),
                Arrays.asList(mapper.readValue(r.getConcepts(), ReportResponse.Concept[].class)),
                Arrays.asList(mapper.readValue(r.getRecallQuestions(), String[].class)),
                r.getNextTopic(), r.getCreatedAt());
    }
}