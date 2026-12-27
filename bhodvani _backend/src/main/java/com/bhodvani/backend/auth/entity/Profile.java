package com.bhodvani.backend.auth.entity;

import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "profiles")
public class Profile {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    private String email;
    private String preferredLanguage = "en-IN";

    protected Profile() {}
    public Profile(String email) { this.email = email; }

    public UUID getId() { return id; }
    public String getEmail() { return email; }
    public String getPreferredLanguage() { return preferredLanguage; }
    public void setPreferredLanguage(String language) { this.preferredLanguage = language; }
}