package com.bhodvani.backend.auth.service;

import com.bhodvani.backend.auth.dto.PortfolioResponse;
import com.bhodvani.backend.auth.repository.ProfileRepository;
import com.bhodvani.backend.progress.service.ProgressService;
import com.bhodvani.backend.report.dto.ReportResponse;
import com.bhodvani.backend.report.repository.ReportRepository;
import com.bhodvani.backend.session.repository.SessionRepository;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.ObjectMapper;

@Service
public class ProfileService {

    private final ProfileRepository profiles;
    private final SessionRepository sessions;
    private final ReportRepository reports;
    private final ProgressService progress;
    private final ObjectMapper mapper;

    public ProfileService(ProfileRepository profiles, SessionRepository sessions,
                          ReportRepository reports, ProgressService progress, ObjectMapper mapper) {
        this.profiles = profiles;
        this.sessions = sessions;
        this.reports = reports;
        this.progress = progress;
        this.mapper = mapper;
    }

    public PortfolioResponse portfolio(String userId) {
        var profile = profiles.findById(UUID.fromString(userId))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        var topics = new ArrayList<PortfolioResponse.Topic>();
        int total = 0;

        for (var session : sessions.findByUserIdOrderByCreatedAtDesc(userId)) {
            var report = reports.findBySessionId(session.getId());
            if (report.isEmpty()) {
                continue;
            }
            var concepts = Arrays.asList(mapper.readValue(
                    report.get().getConcepts(), ReportResponse.Concept[].class));
            List<ReportResponse.Concept> understood = concepts.stream()
                    .filter(c -> c.state().equals("UNDERSTOOD"))
                    .toList();
            List<String> revisit = concepts.stream()
                    .filter(c -> !c.state().equals("UNDERSTOOD"))
                    .map(ReportResponse.Concept::name)
                    .toList();
            total += understood.size();
            topics.add(new PortfolioResponse.Topic(session.getTopic(), session.getLanguage(),
                    session.getCompletedAt(), understood, revisit));
        }
        topics.sort(Comparator.comparing(PortfolioResponse.Topic::completedAt).reversed());

        return new PortfolioResponse(profile.getEmail(), profile.getPreferredLanguage(),
                progress.get(userId), total, topics);
    }
}