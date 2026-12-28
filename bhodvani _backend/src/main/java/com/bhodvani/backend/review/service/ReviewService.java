package com.bhodvani.backend.review.service;

import com.bhodvani.backend.common.Language;
import com.bhodvani.backend.interview.service.InterviewOrchestrator;
import com.bhodvani.backend.report.dto.ReportResponse;
import com.bhodvani.backend.report.repository.ReportRepository;
import com.bhodvani.backend.review.dto.ReviewDtos.*;
import com.bhodvani.backend.review.entity.ConceptReview;
import com.bhodvani.backend.review.repository.ReviewRepository;
import com.bhodvani.backend.session.entity.LearningSession;
import com.bhodvani.backend.session.repository.SessionRepository;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.ObjectMapper;

@Service
public class ReviewService {

    private final SessionRepository sessions;
    private final ReportRepository reports;
    private final ReviewRepository reviews;
    private final InterviewOrchestrator orchestrator;
    private final ObjectMapper mapper;
    private final int[] intervals;

    public ReviewService(SessionRepository sessions, ReportRepository reports,
                         ReviewRepository reviews, InterviewOrchestrator orchestrator,
                         ObjectMapper mapper,
                         @Value("${app.review-intervals}") int[] intervals) {
        this.sessions = sessions;
        this.reports = reports;
        this.reviews = reviews;
        this.orchestrator = orchestrator;
        this.mapper = mapper;
        this.intervals = intervals;
    }

    public List<Due> due(String userId) {
        var due = new ArrayList<Due>();
        for (var session : sessions.findByUserIdOrderByCreatedAtDesc(userId)) {
            var report = reports.findBySessionId(session.getId());
            if (report.isEmpty()) {
                continue;
            }
            var history = reviews.findBySessionIdOrderByReviewedAt(session.getId());
            for (var c : mapper.readValue(report.get().getConcepts(),
                    ReportResponse.Concept[].class)) {
                if (c.state().equals("UNDERSTOOD")) {
                    continue;
                }
                var mine = history.stream()
                        .filter(r -> r.getConcept().equals(c.name())).toList();
                Instant at = dueAt(report.get().getCreatedAt(), mine);
                if (at != null && !at.isAfter(Instant.now())) {
                    due.add(new Due(session.getId(), session.getTopic(), c.name(),
                            session.getLanguage(), passes(mine)));
                }
            }
        }
        return due;
    }

    public QuestionResponse question(String userId, QuestionRequest request) {
        LearningSession session = requireDue(userId, request.sessionId(), request.concept());
        return orchestrator.reviewQuestion(language(session),
                context(session, request.concept()));
    }

    public Result answer(String userId, AnswerRequest request) {
        LearningSession session = requireDue(userId, request.sessionId(), request.concept());
        var grade = orchestrator.gradeReview(language(session),
                context(session, request.concept())
                        + "\nQuestion: " + request.question()
                        + "\nLearner answer: " + request.answer());
        reviews.save(new ConceptReview(session.getId(), request.concept(), grade.correct()));

        var mine = reviews.findBySessionIdOrderByReviewedAt(session.getId()).stream()
                .filter(r -> r.getConcept().equals(request.concept())).toList();
        Instant next = dueAt(reports.findBySessionId(session.getId())
                .orElseThrow().getCreatedAt(), mine);
        return new Result(grade.correct(), grade.feedback(), next == null, next);
    }

    // null means the concept has passed every review
    private Instant dueAt(Instant reportAt, List<ConceptReview> history) {
        int passed = passes(history);
        if (passed >= intervals.length) {
            return null;
        }
        var last = history.isEmpty() ? null : history.get(history.size() - 1);
        if (last != null && !last.isPassed()) {
            return last.getReviewedAt().plus(Duration.ofDays(intervals[0]));
        }
        Instant at = reportAt.plus(Duration.ofDays(intervals[passed]));
        if (last != null) {
            Instant spaced = last.getReviewedAt()
                    .plus(Duration.ofDays(intervals[passed] - intervals[passed - 1]));
            return spaced.isAfter(at) ? spaced : at;
        }
        return at;
    }

    private int passes(List<ConceptReview> history) {
        return (int) history.stream().filter(ConceptReview::isPassed).count();
    }

    private LearningSession requireDue(String userId, UUID sessionId, String concept) {
        boolean isDue = due(userId).stream().anyMatch(d ->
                d.sessionId().equals(sessionId) && d.concept().equals(concept));
        if (!isDue) {
            throw new ResponseStatusException(HttpStatus.CONFLICT);
        }
        return sessions.findByIdAndUserId(sessionId, userId).orElseThrow();
    }

    private String language(LearningSession session) {
        return Language.fromCode(session.getLanguage()).orElseThrow().label();
    }

    private String context(LearningSession session, String concept) {
        return "Topic: " + session.getTopic()
                + "\nNotes: " + (session.getNotes() == null ? "" : session.getNotes())
                + "\nConcept: " + concept;
    }
}