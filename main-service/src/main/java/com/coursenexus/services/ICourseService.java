package com.coursenexus.services;

import com.coursenexus.models.Course;
import java.util.List;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;

public interface ICourseService {
    List<Course> getCourses(Authentication auth);

    ResponseEntity<?> getCourseById(int id);

    ResponseEntity<?> createCourse(Map<String, Object> body, Authentication auth);

    ResponseEntity<?> updateCourse(int id, Map<String, Object> body, Authentication auth);

    ResponseEntity<?> updateStatus(int id, Map<String, Object> body, Authentication auth);

    ResponseEntity<?> deleteCourse(int id, Authentication auth);
}
