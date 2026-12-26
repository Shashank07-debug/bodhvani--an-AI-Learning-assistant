package com.bhodvani.backend.turn.repository;

import com.bhodvani.backend.turn.entity.SessionTurn;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TurnRepository extends JpaRepository<SessionTurn, UUID> {
    List<SessionTurn> findBySessionIdOrderByTurnNo(UUID sessionId);
}