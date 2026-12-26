package com.bhodvani.backend.sarvam.service;

import com.bhodvani.backend.config.SarvamProperties;
import com.bhodvani.backend.sarvam.dto.ChatRequest;
import com.bhodvani.backend.sarvam.dto.ChatResponse;
import java.util.List;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

@Service
@ConditionalOnProperty(name = "sarvam.mock", havingValue = "false")
public class SarvamChatClient {

    public static class AiException extends RuntimeException {
        private final boolean retryable;

        public AiException(String message, boolean retryable) {
            super(message);
            this.retryable = retryable;
        }

        public boolean isRetryable() {
            return retryable;
        }
    }

    private final RestClient restClient;
    private final SarvamProperties props;

    public SarvamChatClient(RestClient sarvamRestClient, SarvamProperties props) {
        this.restClient = sarvamRestClient;
        this.props = props;
    }

    public String complete(String systemPrompt, String userPrompt) {
        var request = new ChatRequest(props.chatModel(), List.of(
                new ChatRequest.Message("system", systemPrompt),
                new ChatRequest.Message("user", userPrompt)), 2000, "low");
        try {
            return send(request);
        } catch (RestClientResponseException e) {
            int status = e.getStatusCode().value();
            if (status == 429 || status >= 500) {
                return retry(request);
            }
            throw new AiException("Sarvam rejected the request: " + status, false);
        } catch (RestClientException e) {
            throw new AiException("Could not reach Sarvam", true);
        }
    }

    private String retry(ChatRequest request) {
        try {
            Thread.sleep(1000);
            return send(request);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new AiException("Interrupted", true);
        } catch (RestClientException e) {
            throw new AiException("Sarvam is unavailable", true);
        }
    }

    private String send(ChatRequest request) {
        ChatResponse response = restClient.post()
                .uri("/v1/chat/completions")
                .header("api-subscription-key", props.apiKey())
                .contentType(MediaType.APPLICATION_JSON)
                .body(request)
                .retrieve()
                .body(ChatResponse.class);

        if (response == null || response.choices() == null || response.choices().isEmpty()
                || response.choices().get(0).message() == null
                || response.choices().get(0).message().content() == null) {
            throw new AiException("Sarvam returned an empty reply", true);
        }
        return response.choices().get(0).message().content();
    }
}