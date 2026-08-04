package com.coursenexus.services;

import com.coursenexus.clients.MainServiceClient;
import feign.FeignException;
import java.math.BigDecimal;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

@Service
public class PaymentServiceImpl implements IPaymentService {
    private final MainServiceClient mainServiceClient;

    public PaymentServiceImpl(MainServiceClient mainServiceClient) {
        this.mainServiceClient = mainServiceClient;
    }

    @Override
    public ResponseEntity<?> createOrder(Map<String, Object> body, Authentication auth) {
        int courseId = getInt(body, "courseId", 0);
        MainServiceClient.CourseSummary course;
        try {
            var courseResponse = mainServiceClient.getCourse(courseId);
            course = courseResponse.getBody();
        } catch (FeignException.NotFound exception) {
            return ResponseEntity.badRequest().body(Map.of("error", "Course not found"));
        } catch (FeignException exception) {
            return ResponseEntity.status(502).body(Map.of("error", "Unable to contact the course service"));
        }
        if (course == null || course.courseName() == null || course.price() == null) {
            return ResponseEntity.status(502).body(Map.of("error", "Invalid response from the course service"));
        }

        BigDecimal price = course.price();
        String orderId = "order_mock_" + UUID.randomUUID().toString().replace("-", "").substring(0, 12);
        int userId = getUserId(auth);

        return ResponseEntity.ok(
                Map.of("id", orderId, "entity", "order", "amount", price.multiply(BigDecimal.valueOf(100)).intValue(),
                        "currency", "INR", "receipt", "receipt_u" + userId + "_c" + courseId, "status", "created",
                        "key", "mock_key_id", "courseName", course.courseName(), "coursePrice", price));
    }

    @Override
    public ResponseEntity<?> verifyPayment(Map<String, Object> body, Authentication auth) {
        int userId = getUserId(auth);
        int courseId = getInt(body, "courseId", 0);

        try {
            mainServiceClient.enroll(Map.of("userId", userId, "courseId", courseId));
        } catch (FeignException.Conflict exception) {
            return ResponseEntity.status(409).body(Map.of("success", false, "error", "User is already enrolled"));
        } catch (FeignException.NotFound exception) {
            return ResponseEntity.status(404).body(Map.of("success", false, "error", "Course not found"));
        } catch (FeignException exception) {
            return ResponseEntity.status(502).body(Map.of("success", false, "error", "Unable to complete enrollment"));
        }

        return ResponseEntity.ok(Map.of("success", true, "message", "Payment verified and enrollment completed.",
                "enrollResult", "Enrolled successfully"));
    }

    private static int getUserId(Authentication auth) {
        try {
            return Integer.parseInt(auth.getName());
        } catch (Exception e) {
            return 1;
        }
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
