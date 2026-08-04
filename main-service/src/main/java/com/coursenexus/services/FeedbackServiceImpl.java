package com.coursenexus.services;

import com.coursenexus.models.Feedback;
import com.coursenexus.repositories.IEnrollmentRepository;
import com.coursenexus.repositories.IFeedbackRepository;
import java.util.List;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

@Service
public class FeedbackServiceImpl implements IFeedbackService {
    private final IFeedbackRepository IFeedbackRepository;
    private final IEnrollmentRepository IEnrollmentRepository;

    public FeedbackServiceImpl(IFeedbackRepository IFeedbackRepository, IEnrollmentRepository IEnrollmentRepository) {
        this.IFeedbackRepository = IFeedbackRepository;
        this.IEnrollmentRepository = IEnrollmentRepository;
    }

    @Override
    public List<Feedback> getFeedbackByCourseId(int courseId) {
        return IFeedbackRepository.findByCourseIdWithUsernames(courseId);
    }

    @Override
    public ResponseEntity<?> createFeedback(Map<String, Object> body, Authentication auth) {
        int userId = getUserId(auth);
        int courseId = getInt(body, "courseId", 0);
        int rating = getInt(body, "rating", 0);
        String comment = str(body, "comment", "");

        if (rating < 1 || rating > 5) {
            return ResponseEntity.badRequest().body(Map.of("error", "Rating must be between 1 and 5 stars."));
        }

        if (!IEnrollmentRepository.exists(userId, courseId)) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "You must be enrolled in this course to leave feedback."));
        }

        Feedback existing = IFeedbackRepository.findByUserAndCourse(userId, courseId);
        if (existing == null) {
            IFeedbackRepository.create(courseId, userId, rating, comment);
        } else {
            IFeedbackRepository.update(existing.id(), rating, comment);
        }

        return ResponseEntity.ok(Map.of("success", true, "message", "Feedback submitted successfully."));
    }

    private static int getUserId(Authentication auth) {
        try {
            return Integer.parseInt(auth.getName());
        } catch (Exception e) {
            return 0;
        }
    }

    private static String str(Map<String, Object> body, String key, String defaultValue) {
        if (body.containsKey(key) && body.get(key) != null) {
            return String.valueOf(body.get(key));
        }
        return defaultValue;
    }

    private static int getInt(Map<String, Object> body, String key, int defaultValue) {
        Object val = body.get(key);
        if (val instanceof Number n)
            return n.intValue();
        try {
            return Integer.parseInt(String.valueOf(val));
        } catch (Exception e) {
            return defaultValue;
        }
    }
}
