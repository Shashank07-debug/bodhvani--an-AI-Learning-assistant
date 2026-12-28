package com.bhodvani.backend.review.repository;

import com.bhodvani.backend.review.entity.ConceptReview;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReviewRepository extends JpaRepository<ConceptReview, UUID> {
    List<ConceptReview> findBySessionIdOrderByReviewedAt(UUID sessionId);
}