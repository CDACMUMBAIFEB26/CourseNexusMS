package com.coursenexus.controllers;

import com.coursenexus.models.CourseVideo;
import com.coursenexus.services.ICourseVideoService;
import java.util.List;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/course-videos")
public class CourseVideosController {
    private final ICourseVideoService ICourseVideoService;

    public CourseVideosController(ICourseVideoService ICourseVideoService) {
        this.ICourseVideoService = ICourseVideoService;
    }

    @GetMapping("/{courseId}")
    public List<CourseVideo> list(@PathVariable int courseId) {
        return ICourseVideoService.getVideosByCourseId(courseId);
    }

    @PostMapping
    public ResponseEntity<?> add(@RequestBody Map<String, Object> body, Authentication a) {
        return ICourseVideoService.addVideo(body, a);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable int id, @RequestBody Map<String, Object> body, Authentication a) {
        return ICourseVideoService.updateVideo(id, body, a);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable int id, Authentication a) {
        return ICourseVideoService.deleteVideo(id, a);
    }
}
