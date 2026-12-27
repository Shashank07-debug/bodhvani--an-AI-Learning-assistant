package com.bhodvani.backend.progress.dto;

import java.util.List;

public record ProgressResponse(int xp, int level, int xpToNextLevel, int streak,
                               int longestStreak, boolean studiedToday, int completedSessions, List<Badge> badges) {

    public record Badge(String code, String title, int current, int target, boolean unlocked) {
    }
}