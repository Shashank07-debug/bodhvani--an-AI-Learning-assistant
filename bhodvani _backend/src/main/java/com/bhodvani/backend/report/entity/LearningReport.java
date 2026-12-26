package com.bhodvani.backend.report.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "learning_reports")
public class LearningReport {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    private UUID sessionId;

    @JdbcTypeCode(SqlTypes.JSON)
    private String concepts;

    @JdbcTypeCode(SqlTypes.JSON)
    private String recallQuestions;

    private String nextTopic;
    private Instant createdAt = Instant.now();

    protected LearningReport() {
    }

    public LearningReport(UUID sessionId, String concepts, String recallQuestions,
                          String nextTopic) {
        this.sessionId = sessionId;
        this.concepts = concepts;
        this.recallQuestions = recallQuestions;
        this.nextTopic = nextTopic;
    }

    public UUID getSessionId() { return sessionId; }
    public String getConcepts() { return concepts; }
    public String getRecallQuestions() { return recallQuestions; }
    public String getNextTopic() { return nextTopic; }
    public Instant getCreatedAt() { return createdAt; }
}