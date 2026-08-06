package com.coursenexus.services;

import com.coursenexus.models.Enrollment;
import java.util.List;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;

public interface IEnrollmentService {
    List<Enrollment> getAllEnrollments();

    ResponseEntity<?> getEnrollmentsByUserId(int userId, Authentication auth);

    ResponseEntity<?> enroll(Map<String, Object> body, Authentication auth);

    ResponseEntity<?> unenroll(int userId, int courseId, Authentication auth);
}
