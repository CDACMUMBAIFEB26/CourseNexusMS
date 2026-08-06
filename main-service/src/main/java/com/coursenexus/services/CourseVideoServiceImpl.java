package com.coursenexus.services;

import com.coursenexus.models.CourseVideo;
import com.coursenexus.repositories.ICourseVideoRepository;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

@Service
public class CourseVideoServiceImpl implements ICourseVideoService {
    private final ICourseVideoRepository videoRepository;

    public CourseVideoServiceImpl(ICourseVideoRepository videoRepository) {
        this.videoRepository = videoRepository;
    }

    @Override
    public List<CourseVideo> getVideosByCourseId(int courseId) {
        return videoRepository.findByCourseId(courseId);
    }

    @Override
    public ResponseEntity<?> addVideo(Map<String, Object> body, Authentication auth) {
        if (!isManager(auth)) {
            return ResponseEntity.status(403).body(Map.of("error", "Access denied"));
        }

        int courseId = getInt(body, "courseId", 0);
        String title = str(body, "title", "");
        String videoUrl = str(body, "videoUrl", "");
        int orderIndex = getInt(body, "orderIndex", 0);
        int durationMinutes = getInt(body, "durationMinutes", 0);

        int id = videoRepository.create(courseId, title, videoUrl, orderIndex, durationMinutes);
        CourseVideo video = videoRepository.findById(id);
        return ResponseEntity.ok(video);
    }

    @Override
    public ResponseEntity<?> updateVideo(int id, Map<String, Object> body, Authentication auth) {
        if (!isManager(auth)) {
            return ResponseEntity.status(403).body(Map.of("error", "Access denied"));
        }

        String title = str(body, "title", "");
        String videoUrl = str(body, "videoUrl", "");
        int orderIndex = getInt(body, "orderIndex", 0);
        int durationMinutes = getInt(body, "durationMinutes", 0);

        if (!videoRepository.update(id, title, videoUrl, orderIndex, durationMinutes)) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(videoRepository.findById(id));
    }

    @Override
    public ResponseEntity<?> deleteVideo(int id, Authentication auth) {
        if (!isManager(auth)) {
            return ResponseEntity.status(403).body(Map.of("error", "Access denied"));
        }

        if (!videoRepository.delete(id)) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(Map.of("message", "Video deleted"));
    }

    private static boolean isManager(Authentication auth) {
        String role = auth == null ? ""
                : auth.getAuthorities().stream().findFirst().map(a -> a.getAuthority()).orElse("");
        return Set.of("ROLE_ADMIN", "ROLE_INSTRUCTOR").contains(role);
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
}
