package com.bhodvani.backend.turn.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "session_turns")
public class SessionTurn {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    private UUID sessionId;
    private int turnNo;
    private String clientTurnId;
    private String question;
    private String answer;
    private String kind;
    private String feedback;
    private String action;
    private String nextQuestion;
    private String concept;
    private Instant createdAt = Instant.now();

    protected SessionTurn() {
    }

    public SessionTurn(UUID sessionId, int turnNo, String clientTurnId, String question,
                       String answer, String kind, String feedback, String action,
                       String nextQuestion, String concept) {
        this.sessionId = sessionId;
        this.turnNo = turnNo;
        this.clientTurnId = clientTurnId;
        this.question = question;
        this.answer = answer;
        this.kind = kind;
        this.feedback = feedback;
        this.action = action;
        this.nextQuestion = nextQuestion;
        this.concept = concept;
    }

    public UUID getId() { return id; }
    public int getTurnNo() { return turnNo; }
    public String getClientTurnId() { return clientTurnId; }
    public String getQuestion() { return question; }
    public String getAnswer() { return answer; }
    public String getKind() { return kind; }
    public String getFeedback() { return feedback; }
    public String getAction() { return action; }
    public String getNextQuestion() { return nextQuestion; }
    public String getConcept() { return concept; }
}