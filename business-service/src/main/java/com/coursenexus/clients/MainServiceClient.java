package com.coursenexus.clients;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.math.BigDecimal;
import java.util.Map;
import java.util.List;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "main-service")
public interface MainServiceClient {
    @GetMapping("/api/courses")
    List<CourseSummary> getCourses();

    @GetMapping("/api/courses/{id}")
    ResponseEntity<CourseSummary> getCourse(@PathVariable int id);

    @PostMapping("/api/learning")
    ResponseEntity<?> enroll(@RequestBody Map<String, Object> request);

    record CourseSummary(@JsonProperty("course_id") int courseId, @JsonProperty("course_name") String courseName,
            BigDecimal price) {
    }
}
