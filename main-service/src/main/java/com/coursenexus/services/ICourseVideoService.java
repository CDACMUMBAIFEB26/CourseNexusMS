package com.coursenexus.services;

import com.coursenexus.models.CourseVideo;
import java.util.List;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;

public interface ICourseVideoService {
    List<CourseVideo> getVideosByCourseId(int courseId);

    ResponseEntity<?> addVideo(Map<String, Object> body, Authentication auth);

    ResponseEntity<?> updateVideo(int id, Map<String, Object> body, Authentication auth);

    ResponseEntity<?> deleteVideo(int id, Authentication auth);
}
