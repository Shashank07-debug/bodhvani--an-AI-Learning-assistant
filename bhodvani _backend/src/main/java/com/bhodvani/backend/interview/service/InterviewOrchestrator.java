package com.bhodvani.backend.interview.service;

import com.bhodvani.backend.report.dto.ReportResponse;
import com.bhodvani.backend.review.dto.ReviewDtos;
import com.bhodvani.backend.sarvam.service.SarvamChatClient;
import com.bhodvani.backend.sarvam.service.SarvamChatClient.AiException;
import com.bhodvani.backend.interview.dto.ExplainResponse;
import java.util.List;
import java.util.function.Predicate;
import org.springframework.stereotype.Service;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.ObjectMapper;

@Service
public class InterviewOrchestrator {

    public record Plan(List<String> concepts, String openingQuestion, String mode) {
    }

    public record Reply(String feedback, String action, String question, String concept) {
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

    public Plan createPlan(String topic, String notes, String language, String level,
                           String mode) {
        boolean teach = "TEACH".equals(mode);
        String system = teach
                ? prompts.teachPlanSystemPrompt(language, level)
                : prompts.planSystemPrompt(language, level);
        Plan plan = ask(system, prompts.planUserPrompt(topic, notes), Plan.class,
                p -> p.concepts() != null && !p.concepts().isEmpty()
                        && p.openingQuestion() != null);
        return new Plan(plan.concepts(), plan.openingQuestion(), teach ? "TEACH" : "TUTOR");
    }

    public Reply evaluate(String language, String level, String context, String mode) {
        String system = "TEACH".equals(mode)
                ? prompts.teachTurnSystemPrompt(language, level)
                : prompts.turnSystemPrompt(language, level);
        return ask(system, context, Reply.class,
                r -> r.feedback() != null && r.action() != null
                        && List.of("HINT", "NEXT", "FINISH").contains(r.action())
                        && (r.action().equals("FINISH") || r.question() != null));
    }

    public Plan readPlan(String json) {
        return mapper.readValue(json, Plan.class);
    }

    public String writePlan(Plan plan) {
        return mapper.writeValueAsString(plan);
    }

    private <T> T ask(String system, String user, Class<T> type, Predicate<T> valid) {
        for (int attempt = 0; attempt < 2; attempt++) {
            String reply = chatClient.complete(system, user);
            int start = reply.indexOf('{');
            int end = reply.lastIndexOf('}');
            if (start < 0 || end < start) {
                continue;
            }
            try {
                T result = mapper.readValue(reply.substring(start, end + 1), type);
                if (valid.test(result)) {
                    return result;
                }
            } catch (JacksonException e) {
                // invalid JSON: try once more
            }
        }
        throw new AiException("Sarvam returned an unusable reply", true);
    }
    public record Draft(List<ReportResponse.Concept> concepts,
                        List<String> recallQuestions, String nextTopic) {
    }
    public record Grade(Boolean correct, String feedback) {
    }

    public ReviewDtos.QuestionResponse reviewQuestion(String language, String context) {
        return ask(prompts.reviewQuestionPrompt(language), context,
                ReviewDtos.QuestionResponse.class, r -> r.question() != null);
    }

    public Grade gradeReview(String language, String context) {
        return ask(prompts.reviewGradePrompt(language), context, Grade.class,
                g -> g.correct() != null && g.feedback() != null);
    }

    public ExplainResponse explain(String language, String context) {
        return ask(prompts.explainSystemPrompt(language), context, ExplainResponse.class,
                r -> r.explanation() != null);
    }
    public Draft report(String language, String context) {
        return ask(prompts.reportSystemPrompt(language), context, Draft.class,
                d -> d.concepts() != null && d.recallQuestions() != null);
    }
}