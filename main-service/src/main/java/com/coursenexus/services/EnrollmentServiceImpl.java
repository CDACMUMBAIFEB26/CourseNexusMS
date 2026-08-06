package com.coursenexus.services;

import com.coursenexus.models.Course;
import com.coursenexus.models.Enrollment;
import com.coursenexus.repositories.ICourseRepository;
import com.coursenexus.repositories.IEnrollmentRepository;
import java.util.List;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

@Service
public class EnrollmentServiceImpl implements IEnrollmentService {
    private final IEnrollmentRepository IEnrollmentRepository;
    private final ICourseRepository ICourseRepository;

    public EnrollmentServiceImpl(IEnrollmentRepository IEnrollmentRepository, ICourseRepository ICourseRepository) {
        this.IEnrollmentRepository = IEnrollmentRepository;
        this.ICourseRepository = ICourseRepository;
    }

    @Override
    public List<Enrollment> getAllEnrollments() {
        return IEnrollmentRepository.findAll();
    }

    @Override
    public ResponseEntity<?> getEnrollmentsByUserId(int userId, Authentication auth) {
        int signedInUserId = getUserId(auth);
        if (signedInUserId != userId) {
            return ResponseEntity.status(403).body(Map.of("error", "Access denied"));
        }
        return ResponseEntity.ok(IEnrollmentRepository.findByUserId(userId));
    }

    @Override
    public ResponseEntity<?> enroll(Map<String, Object> body, Authentication auth) {
        int signedInUserId = getUserId(auth);
        int userId = getInt(body, "userId", 0);
        int courseId = getInt(body, "courseId", 0);

        if (signedInUserId != userId) {
            return ResponseEntity.status(403).body(Map.of("error", "Access denied"));
        }

        Course course = ICourseRepository.findById(courseId);
        if (course == null) {
            return ResponseEntity.status(404).body(Map.of("success", false, "error", "Course not found"));
        }

        if (IEnrollmentRepository.exists(userId, courseId)) {
            return ResponseEntity.status(409)
                    .body(Map.of("success", false, "error", "User is already enrolled in this course."));
        }

        IEnrollmentRepository.create(userId, courseId);
        return ResponseEntity.ok(Map.of("success", true, "message", "Enrolled successfully"));
    }

    @Override
    public ResponseEntity<?> unenroll(int userId, int courseId, Authentication auth) {
        int signedInUserId = getUserId(auth);
        if (signedInUserId != userId) {
            return ResponseEntity.status(403).body(Map.of("error", "Access denied"));
        }

        if (!IEnrollmentRepository.delete(userId, courseId)) {
            return ResponseEntity.status(404).body(Map.of("success", false, "error", "Enrollment not found"));
        }

        return ResponseEntity.ok(Map.of("success", true, "message", "Unenrolled successfully"));
    }

    private static int getUserId(Authentication auth) {
        try {
            return Integer.parseInt(auth.getName());
        } catch (Exception e) {
            return 0;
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
