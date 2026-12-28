package com.bhodvani.backend.review.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "concept_reviews")
public class ConceptReview {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    private UUID sessionId;
    private String concept;
    private boolean passed;
    private Instant reviewedAt = Instant.now();

    protected ConceptReview() {}
    public ConceptReview(UUID sessionId, String concept, boolean passed) {
        this.sessionId = sessionId;
        this.concept = concept;
        this.passed = passed;
    }

    public String getConcept() { return concept; }
    public boolean isPassed() { return passed; }
    public Instant getReviewedAt() { return reviewedAt; }
}