package com.bhodvani.backend.progress.service;

import com.bhodvani.backend.progress.dto.ProgressResponse;
import com.bhodvani.backend.report.dto.ReportResponse;
import com.bhodvani.backend.report.repository.ReportRepository;
import com.bhodvani.backend.session.repository.SessionRepository;
import com.bhodvani.backend.turn.repository.TurnRepository;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.springframework.stereotype.Service;
import tools.jackson.databind.ObjectMapper;

@Service
public class ProgressService {

    private static final ZoneId ZONE = ZoneId.of("Asia/Kolkata");

    private final SessionRepository sessions;
    private final TurnRepository turns;
    private final ReportRepository reports;
    private final ObjectMapper mapper;

    public ProgressService(SessionRepository sessions, TurnRepository turns,
                           ReportRepository reports, ObjectMapper mapper) {
        this.sessions = sessions;
        this.turns = turns;
        this.reports = reports;
        this.mapper = mapper;
    }

    public ProgressResponse get(String userId) {
        int xp = 0;
        int completed = 0;
        boolean mastered = false;
        Set<LocalDate> days = new HashSet<>();

        for (var session : sessions.findByUserIdOrderByCreatedAtDesc(userId)) {
            xp += 10 * (int) turns.findBySessionIdOrderByTurnNo(session.getId()).stream()
                    .filter(t -> t.getKind().equals("ANSWER"))
                    .count();
            if (!session.getStatus().equals("COMPLETED")) {
                continue;
            }
            completed++;
            xp += 30;
            days.add(LocalDate.ofInstant(session.getCompletedAt(), ZONE));

            var report = reports.findBySessionId(session.getId());
            if (report.isPresent()) {
                var concepts = Arrays.asList(mapper.readValue(
                        report.get().getConcepts(), ReportResponse.Concept[].class));
                long understood = concepts.stream()
                        .filter(c -> c.state().equals("UNDERSTOOD"))
                        .count();
                xp += 50 * (int) understood;
                mastered |= !concepts.isEmpty() && understood == concepts.size();
            }
        }

        // Streak: consecutive days ending today or yesterday
        LocalDate day = LocalDate.now(ZONE);
        if (!days.contains(day)) {
            day = day.minusDays(1);
        }
        int streak = 0;
        while (days.contains(day)) {
            streak++;
            day = day.minusDays(1);
        }

        List<String> badges = new ArrayList<>();
        if (completed > 0) badges.add("FIRST_SESSION");
        if (streak >= 3) badges.add("STREAK_3");
        if (mastered) badges.add("MASTERED_TOPIC");

        return new ProgressResponse(xp, xp / 200 + 1, 200 - xp % 200, streak,
                completed, badges);
    }
}