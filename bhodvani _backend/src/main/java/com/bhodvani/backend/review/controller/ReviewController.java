package com.bhodvani.backend.review.controller;

import com.bhodvani.backend.review.dto.ReviewDtos.*;
import com.bhodvani.backend.review.service.ReviewService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {
    private final ReviewService service;

    public ReviewController(ReviewService service) { this.service = service; }

    @GetMapping("/due")
    public List<Due> due(@RequestHeader("X-User-Id") String userId) {
        return service.due(userId);
    }

    @PostMapping("/question")
    public QuestionResponse question(@RequestHeader("X-User-Id") String userId,
                                     @Valid @RequestBody QuestionRequest request) {
        return service.question(userId, request);
    }

    @PostMapping
    public Result answer(@RequestHeader("X-User-Id") String userId,
                         @Valid @RequestBody AnswerRequest request) {
        return service.answer(userId, request);
    }
}