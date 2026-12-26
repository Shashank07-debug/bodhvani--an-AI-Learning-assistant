package com.bhodvani.backend.sarvam.controller;

import com.bhodvani.backend.sarvam.service.SarvamChatClient;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class ChatTestController {

    private final SarvamChatClient chatClient;

    public ChatTestController(SarvamChatClient chatClient) {
        this.chatClient = chatClient;
    }

    @GetMapping("/api/dev/chat")
    public Map<String, String> test() {
        return Map.of("reply", chatClient.complete(
                "You are a Socratic tutor. Reply in one sentence.",
                "I want to learn about gravity."));
    }
}