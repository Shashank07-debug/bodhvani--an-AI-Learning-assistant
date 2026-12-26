package com.bhodvani.backend.sarvam.service;

import com.bhodvani.backend.config.SarvamProperties;
import com.bhodvani.backend.sarvam.service.SarvamChatClient.AiException;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.util.zip.ZipInputStream;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

@Service
public class SarvamDocumentClient {

    @JsonIgnoreProperties(ignoreUnknown = true)
    private record Job(@JsonProperty("job_id") String jobId, String status) {
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    private record Download(String url) {
    }

    private final RestClient restClient;
    private final SarvamProperties props;

    public SarvamDocumentClient(RestClient sarvamRestClient, SarvamProperties props) {
        this.restClient = sarvamRestClient;
        this.props = props;
    }

    public String submit(byte[] data, String filename, String language) {
        if (props.mock()) {
            return "mock-job";
        }
        var body = new LinkedMultiValueMap<String, Object>();
        body.add("file", new ByteArrayResource(data) {
            @Override
            public String getFilename() {
                return filename;
            }
        });
        body.add("language", language);
        body.add("output_format", "md");
        try {
            Job job = restClient.post()
                    .uri("/doc-ai/v1/job/parse")
                    .header("api-subscription-key", props.apiKey())
                    .contentType(MediaType.MULTIPART_FORM_DATA)
                    .body(body)
                    .retrieve()
                    .body(Job.class);
            return job.jobId();
        } catch (RestClientException e) {
            throw new AiException("Document upload failed: " + e.getMessage(), true);
        }
    }

    public String status(String jobId) {
        if (props.mock()) {
            return "completed";
        }
        try {
            return restClient.get()
                    .uri("/doc-ai/v1/job/{id}/status", jobId)
                    .header("api-subscription-key", props.apiKey())
                    .retrieve()
                    .body(Job.class)
                    .status();
        } catch (RestClientException e) {
            throw new AiException("Status check failed: " + e.getMessage(), true);
        }
    }

    public String markdown(String jobId) {
        if (props.mock()) {
            return "Gravity pulls objects toward each other.";
        }
        try {
            Download download = restClient.get()
                    .uri("/doc-ai/v1/job/{id}/download-url", jobId)
                    .header("api-subscription-key", props.apiKey())
                    .retrieve()
                    .body(Download.class);
            // Signed link on another host: do not send the API key
            byte[] zip = restClient.get()
                    .uri(URI.create(download.url()))
                    .retrieve()
                    .body(byte[].class);
            try (var in = new ZipInputStream(new ByteArrayInputStream(zip))) {
                for (var entry = in.getNextEntry(); entry != null; entry = in.getNextEntry()) {
                    if (entry.getName().endsWith(".md")) {
                        return new String(in.readAllBytes(), StandardCharsets.UTF_8);
                    }
                }
            }
            throw new AiException("No text in the result", false);
        } catch (RestClientException | IOException e) {
            throw new AiException("Download failed: " + e.getMessage(), true);
        }
    }
}