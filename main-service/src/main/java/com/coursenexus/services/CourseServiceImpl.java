package com.coursenexus.services;

import com.coursenexus.models.Course;
import com.coursenexus.repositories.ICourseRepository;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

@Service
public class CourseServiceImpl implements ICourseService {
    private final ICourseRepository ICourseRepository;

    public CourseServiceImpl(ICourseRepository ICourseRepository) {
        this.ICourseRepository = ICourseRepository;
    }

    @Override
    public List<Course> getCourses(Authentication auth) {
        String role = getRole(auth);
        int userId = getUserId(auth);

        if ("ROLE_INSTRUCTOR".equals(role)) {
            return ICourseRepository.findByInstructorId(userId);
        } else if ("ROLE_ADMIN".equals(role) || "ROLE_VERIFIER".equals(role)) {
            return ICourseRepository.findAll();
        }
        return ICourseRepository.findApproved();
    }

    @Override
    public ResponseEntity<?> getCourseById(int id) {
        Course course = ICourseRepository.findById(id);
        if (course == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(course);
    }

    @Override
    public ResponseEntity<?> createCourse(Map<String, Object> body, Authentication auth) {
        String role = getRole(auth);
        int userId = getUserId(auth);

        if (!"ROLE_ADMIN".equals(role) && !"ROLE_INSTRUCTOR".equals(role)) {
            return ResponseEntity.status(403).body(Map.of("error", "Access denied"));
        }

        int instructorId = "ROLE_INSTRUCTOR".equals(role) ? userId : getInt(body, "instructorId", userId);
        int courseId = ICourseRepository.create(str(body, "course_name", ""), str(body, "instructor", ""),
                dec(body, "price"), str(body, "description", ""), str(body, "y_link", ""), str(body, "p_link", ""),
                str(body, "category", "General"), "Draft", instructorId);

        return getCourseById(courseId);
    }

    @Override
    public ResponseEntity<?> updateCourse(int id, Map<String, Object> body, Authentication auth) {
        String role = getRole(auth);
        int userId = getUserId(auth);

        Course existing = ICourseRepository.findById(id);
        if (existing == null) {
            return ResponseEntity.notFound().build();
        }

        if (!"ROLE_ADMIN".equals(role) && existing.instructorId() != userId) {
            return ResponseEntity.status(403).body(Map.of("error", "Access denied"));
        }

        int instructorId = "ROLE_ADMIN".equals(role) ? getInt(body, "instructorId", existing.instructorId())
                : existing.instructorId();
        ICourseRepository.update(id, str(body, "course_name", existing.courseName()),
                str(body, "instructor", existing.instructor()), dec(body, "price", existing.price()),
                str(body, "description", existing.description()), str(body, "y_link", existing.yLink()),
                str(body, "p_link", existing.pLink()), str(body, "category", existing.category()), instructorId);

        return getCourseById(id);
    }

    @Override
    public ResponseEntity<?> updateStatus(int id, Map<String, Object> body, Authentication auth) {
        String role = getRole(auth);
        int userId = getUserId(auth);

        Course existing = ICourseRepository.findById(id);
        if (existing == null) {
            return ResponseEntity.notFound().build();
        }

        String status = str(body, "status", "");
        String notes = str(body, "verificationNotes", null);

        boolean canReview = Set.of("ROLE_ADMIN", "ROLE_VERIFIER").contains(role);
        boolean isOwnerSubmitting = "ROLE_INSTRUCTOR".equals(role) && existing.instructorId() == userId
                && "PendingVerification".equals(status);

        if (!canReview && !isOwnerSubmitting) {
            return ResponseEntity.status(403).body(Map.of("error", "Access denied"));
        }

        ICourseRepository.updateStatus(id, status, notes);
        return getCourseById(id);
    }

    @Override
    public ResponseEntity<?> deleteCourse(int id, Authentication auth) {
        String role = getRole(auth);
        int userId = getUserId(auth);

        Course existing = ICourseRepository.findById(id);
        if (existing == null) {
            return ResponseEntity.notFound().build();
        }

        if (!"ROLE_ADMIN".equals(role) && existing.instructorId() != userId) {
            return ResponseEntity.status(403).body(Map.of("error", "Access denied"));
        }

        ICourseRepository.delete(id);
        return ResponseEntity.ok().build();
    }

    private static int getUserId(Authentication auth) {
        try {
            return Integer.parseInt(auth.getName());
        } catch (Exception e) {
            return 0;
        }
    }

    private static String getRole(Authentication auth) {
        return auth == null ? "" : auth.getAuthorities().stream().findFirst().map(a -> a.getAuthority()).orElse("");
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

    private static BigDecimal dec(Map<String, Object> body, String key) {
        Object val = body.get(key);
        if (val instanceof Number n)
            return new BigDecimal(n.toString());
        try {
            return new BigDecimal(String.valueOf(val));
        } catch (Exception e) {
            return BigDecimal.ZERO;
        }
    }

    private static BigDecimal dec(Map<String, Object> body, String key, BigDecimal defaultValue) {
        if (!body.containsKey(key) || body.get(key) == null)
            return defaultValue;
        return dec(body, key);
    }
}
