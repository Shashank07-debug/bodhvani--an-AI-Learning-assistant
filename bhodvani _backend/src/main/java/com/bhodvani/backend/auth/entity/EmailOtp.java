package com.bhodvani.backend.auth.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "email_otps")
public class EmailOtp {
    @Id
    private String email;
    private String codeHash;
    private int attempts;
    private Instant sentAt;
    private Instant expiresAt;

    protected EmailOtp() {}
    public EmailOtp(String email, String codeHash) {
        this.email = email;
        this.codeHash = codeHash;
        this.sentAt = Instant.now();
        this.expiresAt = sentAt.plusSeconds(300);
    }

    public String getCodeHash() { return codeHash; }
    public Instant getSentAt() { return sentAt; }
    public Instant getExpiresAt() { return expiresAt; }
}