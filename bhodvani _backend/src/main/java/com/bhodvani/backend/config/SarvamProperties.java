package com.bhodvani.backend.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("sarvam")
public record SarvamProperties(String apiKey, String baseUrl, boolean mock, String chatModel,
                               String sttModel, String ttsModel, String ttsSpeaker) {
}