package com.coursenexus.controllers;

import com.coursenexus.models.Course;
import com.coursenexus.services.ICourseService;
import java.util.List;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/courses")
public class CoursesController {
    private final ICourseService ICourseService;

    public CoursesController(ICourseService ICourseService) {
        this.ICourseService = ICourseService;
    }

    @GetMapping
    public List<Course> list(Authentication a) {
        return ICourseService.getCourses(a);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> byId(@PathVariable int id) {
        return ICourseService.getCourseById(id);
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Map<String, Object> body, Authentication a) {
        return ICourseService.createCourse(body, a);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable int id, @RequestBody Map<String, Object> body, Authentication a) {
        return ICourseService.updateCourse(id, body, a);
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> status(@PathVariable int id, @RequestBody Map<String, Object> body, Authentication a) {
        return ICourseService.updateStatus(id, body, a);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable int id, Authentication a) {
        return ICourseService.deleteCourse(id, a);
    }
}
