package com.coursenexus.controllers;

import com.coursenexus.models.Feedback;
import com.coursenexus.services.IFeedbackService;
import java.util.List;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/feedback")
public class FeedbackController {
    private final IFeedbackService IFeedbackService;

    public FeedbackController(IFeedbackService IFeedbackService) {
        this.IFeedbackService = IFeedbackService;
    }

    @GetMapping("/course/{courseId}")
    public List<Feedback> list(@PathVariable int courseId) {
        return IFeedbackService.getFeedbackByCourseId(courseId);
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Map<String, Object> body, Authentication a) {
        return IFeedbackService.createFeedback(body, a);
    }
}
