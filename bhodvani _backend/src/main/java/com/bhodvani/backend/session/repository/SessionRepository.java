package com.bhodvani.backend.session.repository;

import com.bhodvani.backend.session.entity.LearningSession;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SessionRepository extends JpaRepository<LearningSession, UUID> {
    List<LearningSession> findByUserIdOrderByCreatedAtDesc(String userId);
    Optional<LearningSession> findByIdAndUserId(UUID id, String userId);
    long countByUserIdAndCreatedAtAfter(String userId, Instant after);
}