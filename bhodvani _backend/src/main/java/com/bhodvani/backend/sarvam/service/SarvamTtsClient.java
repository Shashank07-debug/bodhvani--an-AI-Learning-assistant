package com.bhodvani.backend.sarvam.service;

import com.bhodvani.backend.config.SarvamProperties;
import com.bhodvani.backend.sarvam.dto.TtsRequest;
import com.bhodvani.backend.sarvam.service.SarvamChatClient.AiException;
import java.util.Base64;
import java.util.List;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

@Service
public class SarvamTtsClient {

    private record TtsResult(List<String> audios) {
    }

    private final RestClient restClient;
    private final SarvamProperties props;

    public SarvamTtsClient(RestClient sarvamRestClient, SarvamProperties props) {
        this.restClient = sarvamRestClient;
        this.props = props;
    }

    public byte[] speak(String text, String language) {
        return speak(text, language, props.ttsSpeaker());
    }
    public byte[] speak(String text, String language, String speaker) {
        if (props.mock()) {
            return new byte[0];
        }
        var request = new TtsRequest(text, language, props.ttsModel(),
                props.ttsSpeaker(), "mp3");
        try {
            var result = restClient.post()
                    .uri("/text-to-speech")
                    .header("api-subscription-key", props.apiKey())
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(request)
                    .retrieve()
                    .body(TtsResult.class);
            if (result == null || result.audios() == null || result.audios().isEmpty()) {
                throw new AiException("Empty audio", true);
            }
            return Base64.getDecoder().decode(result.audios().get(0));
        } catch (RestClientException e) {
            throw new AiException("Text to speech failed: " + e.getMessage(), true);
        }
    }
}