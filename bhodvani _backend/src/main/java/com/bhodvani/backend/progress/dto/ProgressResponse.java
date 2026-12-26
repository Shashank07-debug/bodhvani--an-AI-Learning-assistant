package com.bhodvani.backend.progress.dto;

import java.util.List;

public record ProgressResponse(int xp, int level, int xpToNextLevel, int streak,
                               int completedSessions, List<String> badges) {
}