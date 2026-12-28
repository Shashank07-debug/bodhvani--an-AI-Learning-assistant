package com.bhodvani.backend.session.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "learning_sessions")
public class LearningSession {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    private String userId;
    private String topic;
    private String notes;
    private String language;
    private String level;
    private int maxTurns;

    @JdbcTypeCode(SqlTypes.JSON)
    private String plan;

    private String status = "ACTIVE";
    private Instant createdAt = Instant.now();
    private Instant completedAt;

    protected LearningSession() {
    }

    public LearningSession(String userId, String topic, String notes, String language,
                           String level, int maxTurns, String plan) {
        this.userId = userId;
        this.topic = topic;
        this.notes = notes;
        this.language = language;
        this.level = level;
        this.maxTurns = maxTurns;
        this.plan = plan;
    }

    public UUID getId() { return id; }
    public String getTopic() { return topic; }
    public String getNotes() { return notes; }
    public String getLanguage() { return language; }
    public String getLevel() { return level; }
    public int getMaxTurns() { return maxTurns; }
    public String getPlan() { return plan; }
    public String getStatus() { return status; }
    public Instant getCreatedAt() { return createdAt; }
    public void complete() {
        this.status = "COMPLETED";
        this.completedAt = Instant.now();
    }
    public Instant getCompletedAt() { return completedAt; }
    public void changeLanguage(String language) {
        this.language = language;
    }

}