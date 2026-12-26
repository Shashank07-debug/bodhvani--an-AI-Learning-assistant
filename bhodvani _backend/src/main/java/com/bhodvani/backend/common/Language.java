package com.bhodvani.backend.common;

import java.util.Arrays;
import java.util.Optional;

public enum Language {
    ENGLISH("en-IN", "English"), HINDI("hi-IN", "Hindi"), BENGALI("bn-IN", "Bengali"),
    TAMIL("ta-IN", "Tamil"), TELUGU("te-IN", "Telugu"), KANNADA("kn-IN", "Kannada"),
    MALAYALAM("ml-IN", "Malayalam"), MARATHI("mr-IN", "Marathi"),
    GUJARATI("gu-IN", "Gujarati"), PUNJABI("pa-IN", "Punjabi"), ODIA("od-IN", "Odia");

    private final String code;
    private final String label;

    Language(String code, String label) {
        this.code = code;
        this.label = label;
    }

    public String label() {
        return label;
    }

    public static Optional<Language> fromCode(String code) {
        return Arrays.stream(values()).filter(l -> l.code.equals(code)).findFirst();
    }
}