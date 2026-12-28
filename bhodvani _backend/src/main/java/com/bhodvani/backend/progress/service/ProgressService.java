package com.bhodvani.backend.progress.service;

import com.bhodvani.backend.progress.dto.ProgressResponse;
import com.bhodvani.backend.progress.dto.ProgressResponse.Badge;
import com.bhodvani.backend.report.dto.ReportResponse;
import com.bhodvani.backend.report.repository.ReportRepository;
import com.bhodvani.backend.review.repository.ReviewRepository;
import com.bhodvani.backend.session.repository.SessionRepository;
import com.bhodvani.backend.turn.repository.TurnRepository;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.TreeSet;
import org.springframework.stereotype.Service;
import tools.jackson.databind.ObjectMapper;

@Service
public class ProgressService {

    private static final ZoneId ZONE = ZoneId.of("Asia/Kolkata");

    private final SessionRepository sessions;
    private final TurnRepository turns;
    private final ReportRepository reports;
    private final ObjectMapper mapper;
    private final ReviewRepository reviewRepository;

    public ProgressService(SessionRepository sessions, TurnRepository turns,
                           ReportRepository reports, ObjectMapper mapper, ReviewRepository reviewRepository) {
        this.sessions = sessions;
        this.turns = turns;
        this.reports = reports;
        this.mapper = mapper;
        this.reviewRepository = reviewRepository;
    }

    public ProgressResponse get(String userId) {
        int xp = 0;
        int completed = 0;
        int mastered = 0;
        int answers = 0;
        var days = new TreeSet<LocalDate>();
        var topics = new HashSet<String>();
        var languages = new HashSet<String>();

        for (var session : sessions.findByUserIdOrderByCreatedAtDesc(userId)) {
            int count = (int) turns.findBySessionIdOrderByTurnNo(session.getId()).stream()
                    .filter(t -> t.getKind().equals("ANSWER"))
                    .count();
            answers += count;
            xp += 10 * count;
            if (!session.getStatus().equals("COMPLETED")) {
                continue;
            }

            completed++;
            xp += 30;
            days.add(LocalDate.ofInstant(session.getCompletedAt(), ZONE));
            for (var review : reviewRepository
                    .findBySessionIdOrderByReviewedAt(session.getId())) {
                days.add(LocalDate.ofInstant(review.getReviewedAt(), ZONE));
                if (review.isPassed()) {
                    xp += 20;
                }
            }
            topics.add(session.getTopic().trim().toLowerCase());
            languages.add(session.getLanguage());

            var report = reports.findBySessionId(session.getId());
            if (report.isPresent()) {
                var concepts = Arrays.asList(mapper.readValue(
                        report.get().getConcepts(), ReportResponse.Concept[].class));
                int understood = (int) concepts.stream()
                        .filter(c -> c.state().equals("UNDERSTOOD"))
                        .count();
                xp += 50 * understood;
                if (!concepts.isEmpty() && understood == concepts.size()) {
                    mastered++;
                }
            }
        }

        // Longest run of consecutive days
        int longest = 0;
        int run = 0;
        LocalDate previous = null;
        for (LocalDate date : days) {
            run = previous != null && previous.plusDays(1).equals(date) ? run + 1 : 1;
            longest = Math.max(longest, run);
            previous = date;
        }

        // Current streak: consecutive days ending today or yesterday
        LocalDate today = LocalDate.now(ZONE);
        LocalDate day = days.contains(today) ? today : today.minusDays(1);
        int streak = 0;
        while (days.contains(day)) {
            streak++;
            day = day.minusDays(1);
        }

        List<Badge> badges = List.of(
                badge("FIRST_SESSION", "First step", completed, 1),
                badge("SESSIONS_10", "Regular learner", completed, 10),
                badge("STREAK_3", "3-day streak", longest, 3),
                badge("STREAK_7", "Week warrior", longest, 7),
                badge("MASTER", "Topic master", mastered, 1),
                badge("EXPLORER", "Explorer: 5 topics", topics.size(), 5),
                badge("POLYGLOT", "3 languages", languages.size(), 3),
                badge("CURIOUS", "50 answers", answers, 50));

        return new ProgressResponse(xp, xp / 200 + 1, 200 - xp % 200, streak, longest,
                days.contains(today), completed, badges);
    }

    private Badge badge(String code, String title, int current, int target) {
        return new Badge(code, title, Math.min(current, target), target, current >= target);
    }
}