package com.coursenexus.controllers;

import com.coursenexus.models.Enrollment;
import com.coursenexus.services.IEnrollmentService;
import java.util.List;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/learning")
public class LearningController {
    private final IEnrollmentService IEnrollmentService;

    public LearningController(IEnrollmentService IEnrollmentService) {
        this.IEnrollmentService = IEnrollmentService;
    }

    @GetMapping
    public List<Enrollment> all() {
        return IEnrollmentService.getAllEnrollments();
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> byUser(@PathVariable int id, Authentication a) {
        return IEnrollmentService.getEnrollmentsByUserId(id, a);
    }

    @PostMapping
    public ResponseEntity<?> enroll(@RequestBody Map<String, Object> body, Authentication a) {
        return IEnrollmentService.enroll(body, a);
    }

    @DeleteMapping("/{userId}/courses/{courseId}")
    public ResponseEntity<?> unenroll(@PathVariable int userId, @PathVariable int courseId, Authentication a) {
        return IEnrollmentService.unenroll(userId, courseId, a);
    }
}
