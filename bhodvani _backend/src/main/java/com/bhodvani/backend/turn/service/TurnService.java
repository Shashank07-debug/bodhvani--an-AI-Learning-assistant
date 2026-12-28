package com.bhodvani.backend.turn.service;

import com.bhodvani.backend.common.Language;
import com.bhodvani.backend.interview.service.InterviewOrchestrator;
import com.bhodvani.backend.session.entity.LearningSession;
import com.bhodvani.backend.session.repository.SessionRepository;
import com.bhodvani.backend.turn.dto.TurnRequest;
import com.bhodvani.backend.turn.dto.TurnResponse;
import com.bhodvani.backend.turn.entity.SessionTurn;
import com.bhodvani.backend.turn.repository.TurnRepository;
import java.util.List;
import java.util.UUID;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class TurnService {

    private final SessionRepository sessions;
    private final TurnRepository turns;
    private final InterviewOrchestrator orchestrator;

    public TurnService(SessionRepository sessions, TurnRepository turns,
                       InterviewOrchestrator orchestrator) {
        this.sessions = sessions;
        this.turns = turns;
        this.orchestrator = orchestrator;
    }

    public TurnResponse submit(String userId, UUID sessionId, TurnRequest request) {
        LearningSession session = find(userId, sessionId);
        List<SessionTurn> history = turns.findBySessionIdOrderByTurnNo(sessionId);

        // A repeated request returns the saved result, with no new AI call
        for (SessionTurn turn : history) {
            if (turn.getClientTurnId().equals(request.clientTurnId())) {
                return toResponse(turn, session);
            }
        }

        SessionTurn last = history.isEmpty() ? null : history.get(history.size() - 1);
        if (!session.getStatus().equals("ACTIVE") || history.size() >= session.getMaxTurns()
                || (last != null && last.getAction().equals("FINISH"))) {
            throw new ResponseStatusException(HttpStatus.CONFLICT);
        }
        if (request.kind().equals("ANSWER")
                && (request.answer() == null || request.answer().isBlank())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }

        var plan = orchestrator.readPlan(session.getPlan());
        String question = last == null ? plan.openingQuestion() : last.getNextQuestion();
        int turnNo = history.size() + 1;

        var context = new StringBuilder()
                .append("Topic: ").append(session.getTopic())
                .append("\nNotes: ").append(session.getNotes() == null ? "" : session.getNotes())
                .append("\nConcepts: ").append(plan.concepts())
                .append("\nTurn ").append(turnNo).append(" of ").append(session.getMaxTurns());
        for (SessionTurn t : history) {
            context.append("\nQ: ").append(t.getQuestion())
                    .append("\nA (").append(t.getKind()).append("): ").append(t.getAnswer());
        }
        context.append("\nQ: ").append(question)
                .append("\nLatest A (").append(request.kind()).append("): ")
                .append(request.answer());

        Language language = Language.fromCode(session.getLanguage()).orElseThrow();
        var reply = orchestrator.evaluate(language.label(), session.getLevel(),
                context.toString(), plan.mode());

        boolean finished = reply.action().equals("FINISH") || turnNo >= session.getMaxTurns();
        var turn = new SessionTurn(sessionId, turnNo, request.clientTurnId(), question,
                request.answer(), request.kind(), reply.feedback(),
                finished ? "FINISH" : reply.action(),
                finished ? null : reply.question(), reply.concept());
        try {
            return toResponse(turns.save(turn), session);
        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT);
        }
    }

    public List<TurnResponse> list(String userId, UUID sessionId) {
        LearningSession session = find(userId, sessionId);
        return turns.findBySessionIdOrderByTurnNo(sessionId).stream()
                .map(t -> toResponse(t, session)).toList();
    }

    private LearningSession find(String userId, UUID sessionId) {
        return sessions.findByIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    private TurnResponse toResponse(SessionTurn t, LearningSession s) {
        return new TurnResponse(t.getId(), t.getTurnNo(), t.getAnswer(), t.getFeedback(),
                t.getAction(), t.getNextQuestion(), t.getConcept(),
                s.getMaxTurns() - t.getTurnNo());
    }
}