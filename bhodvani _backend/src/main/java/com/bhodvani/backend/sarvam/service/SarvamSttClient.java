package com.bhodvani.backend.sarvam.service;

import com.bhodvani.backend.config.SarvamProperties;
import com.bhodvani.backend.sarvam.dto.TranscriptResponse;
import com.bhodvani.backend.sarvam.service.SarvamChatClient.AiException;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

@Service
public class SarvamSttClient {

    private final RestClient restClient;
    private final SarvamProperties props;

    public SarvamSttClient(RestClient sarvamRestClient, SarvamProperties props) {
        this.restClient = sarvamRestClient;
        this.props = props;
    }

    public TranscriptResponse transcribe(byte[] audio, String filename, String contentType,
                                         String language) {
        if (props.mock()) {
            return new TranscriptResponse("Gravity pulls things down");
        }
        var fileHeaders = new HttpHeaders();
        fileHeaders.setContentType(MediaType.parseMediaType(contentType));
        var file = new ByteArrayResource(audio) {
            @Override
            public String getFilename() {
                return filename;
            }
        };
        var body = new LinkedMultiValueMap<String, Object>();
        body.add("file", new HttpEntity<>(file, fileHeaders));
        body.add("model", props.sttModel());
        body.add("language_code", language);
        try {
            var response = restClient.post()
                    .uri("/speech-to-text")
                    .header("api-subscription-key", props.apiKey())
                    .contentType(MediaType.MULTIPART_FORM_DATA)
                    .body(body)
                    .retrieve()
                    .body(TranscriptResponse.class);
            if (response == null || response.transcript() == null) {
                throw new AiException("Empty transcript", true);
            }
            return response;
        } catch (RestClientException e) {
            throw new AiException("Speech to text failed: " + e.getMessage(), true);
        }
    }
}