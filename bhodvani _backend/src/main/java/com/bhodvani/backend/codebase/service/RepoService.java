package com.bhodvani.backend.codebase.service;

import com.bhodvani.backend.codebase.dto.RepoRequest;
import com.bhodvani.backend.codebase.dto.RepoResponse;
import com.bhodvani.backend.common.Language;
import com.bhodvani.backend.interview.service.PromptBuilder;
import com.bhodvani.backend.sarvam.service.SarvamChatClient;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class RepoService {

    private static final Logger log = LoggerFactory.getLogger(RepoService.class);

    private final GitHubClient github;
    private final SarvamChatClient chat;
    private final PromptBuilder prompts;
    private final Map<String, RepoResponse> jobs = new ConcurrentHashMap<>();
    private final Map<String, String> owners = new ConcurrentHashMap<>();
    private final Set<String> busy = ConcurrentHashMap.newKeySet();

    public RepoService(GitHubClient github, SarvamChatClient chat, PromptBuilder prompts) {
        this.github = github;
        this.chat = chat;
        this.prompts = prompts;
    }

    public RepoResponse start(String userId, RepoRequest request) {
        String language = Language.fromCode(request.language())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST))
                .label();
        if (!busy.add(userId)) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS);
        }
        String id = UUID.randomUUID().toString();
        var pending = new RepoResponse(id, "running", null, 0, 0);
        jobs.put(id, pending);
        owners.put(id, userId);
        String[] parts = request.url().split("/");
        String repo = parts[4].replaceAll("\\.git$", "");

        Thread.ofVirtual().start(() -> {
            try {
                var source = github.read(parts[3], repo);
                if (source.chunks().isEmpty()) {
                    throw new IllegalStateException("No readable files");
                }
                var notes = new StringBuilder();
                int done = 0;
                for (String chunk : source.chunks()) {
                    log.info("Codebase job {}: chunk {} of {}", id, ++done,
                            source.chunks().size());
                    notes.append(chat.complete(prompts.repoNotesPrompt(), chunk)).append('\n');
                }
                String result = chat.complete(
                        prompts.repoFinalPrompt(request.mode(), language), notes.toString());
                jobs.put(id, new RepoResponse(id, "completed", result,
                        source.filesRead(), source.filesSkipped()));
            } catch (Exception e) {
                log.warn("Codebase job failed", e);
                jobs.put(id, new RepoResponse(id, "failed",
                        "Failed: " + e.getMessage(), 0, 0));
            } finally {
                busy.remove(userId);
            }
        });
        return pending;
    }

    public RepoResponse get(String userId, String jobId) {
        if (!userId.equals(owners.get(jobId))) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
        return jobs.get(jobId);
    }
}