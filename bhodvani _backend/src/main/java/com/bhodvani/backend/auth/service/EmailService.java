package com.bhodvani.backend.auth.service;

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {
    private final JavaMailSender sender;

    public EmailService(JavaMailSender sender) { this.sender = sender; }

    public void sendCode(String email, String code) {
        var message = new SimpleMailMessage();
        message.setFrom("no-reply@bodhvani.local");
        message.setTo(email);
        message.setSubject("Your Bodhvani code");
        message.setText("Your code is " + code + ". It expires in 5 minutes.");
        sender.send(message);
    }
}