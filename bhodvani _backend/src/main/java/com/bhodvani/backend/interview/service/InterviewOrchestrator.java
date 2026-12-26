package com.bhodvani.backend.interview.service;

import com.bhodvani.backend.sarvam.service.SarvamChatClient;
import com.bhodvani.backend.sarvam.service.SarvamChatClient.AiException;
import java.util.List;
import org.springframework.stereotype.Service;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.ObjectMapper;

@Service
public class InterviewOrchestrator {

    public record Plan(List<String> concepts, String openingQuestion) {
    }

    private final SarvamChatClient chatClient;
    private final PromptBuilder prompts;
    private final ObjectMapper mapper;

    public InterviewOrchestrator(SarvamChatClient chatClient, PromptBuilder prompts,
                                 ObjectMapper mapper) {
        this.chatClient = chatClient;
        this.prompts = prompts;
        this.mapper = mapper;
    }

    public Plan createPlan(String topic, String notes, String language, String level) {
        for (int attempt = 0; attempt < 2; attempt++) {
            String reply = chatClient.complete(
                    prompts.planSystemPrompt(language, level),
                    prompts.planUserPrompt(topic, notes));
            int start = reply.indexOf('{');
            int end = reply.lastIndexOf('}');
            if (start < 0 || end < start) {
                continue;
            }
            try {
                Plan plan = readPlan(reply.substring(start, end + 1));
                if (plan.concepts() != null && !plan.concepts().isEmpty()
                        && plan.openingQuestion() != null) {
                    return plan;
                }
            } catch (JacksonException e) {
                // invalid JSON: try once more
            }
        }
        throw new AiException("Could not create a plan", true);
    }

    public Plan readPlan(String json) {
        return mapper.readValue(json, Plan.class);
    }

    public String writePlan(Plan plan) {
        return mapper.writeValueAsString(plan);
    }
}