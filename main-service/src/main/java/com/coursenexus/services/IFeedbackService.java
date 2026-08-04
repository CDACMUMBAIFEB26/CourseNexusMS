package com.coursenexus.services;

import com.coursenexus.models.Feedback;
import java.util.List;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;

public interface IFeedbackService {
    List<Feedback> getFeedbackByCourseId(int courseId);

    ResponseEntity<?> createFeedback(Map<String, Object> body, Authentication auth);
}
