package com.bhodvani.backend.sarvam.service;

import com.bhodvani.backend.config.SarvamProperties;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
@ConditionalOnProperty(name = "sarvam.mock", havingValue = "true", matchIfMissing = true)
public class MockSarvamChatClient extends SarvamChatClient {

    public MockSarvamChatClient(RestClient sarvamRestClient, SarvamProperties props) {
        super(sarvamRestClient, props);
    }

    @Override
    public String complete(String systemPrompt, String userPrompt) {
        if (systemPrompt.contains("planning an interview")) {
            return """
                    {"concepts":["Force","Mass","Gravity"],
                     "openingQuestion":"What do you already know about gravity?"}
                    """;
        }
        if (systemPrompt.contains("You assess")) {
            return """
                    {"concepts":[{"name":"Gravity","state":"TAKING_SHAPE",
                      "evidence":"Gravity pulls things down"}],
                     "recallQuestions":["What is gravity?"],"nextTopic":"Orbits"}
                    """;
        }
        if (systemPrompt.contains("study helper")) {
            return """
                    {"explanation":"Gravity attracts masses.",
                     "diagram":"flowchart LR; A[\\"Mass\\"] --> B[\\"Gravity\\"]"}
                    """;
        }
        return """
                {"feedback":"Good start.","action":"NEXT",
                 "question":"Why does mass matter?","concept":"Mass"}
                """;
    }
}