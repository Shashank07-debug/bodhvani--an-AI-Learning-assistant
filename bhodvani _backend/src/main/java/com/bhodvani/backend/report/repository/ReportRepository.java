package com.bhodvani.backend.report.repository;

import com.bhodvani.backend.report.entity.LearningReport;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReportRepository extends JpaRepository<LearningReport, UUID> {
    Optional<LearningReport> findBySessionId(UUID sessionId);
}