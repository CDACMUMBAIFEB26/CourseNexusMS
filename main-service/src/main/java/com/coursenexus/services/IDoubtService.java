package com.coursenexus.services;

import com.coursenexus.models.Doubt;
import java.util.List;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;

public interface IDoubtService {
    List<Doubt> getDoubtsByCourseId(int courseId);

    ResponseEntity<?> createDoubt(Map<String, Object> body, Authentication auth);

    ResponseEntity<?> replyDoubt(int doubtId, Map<String, Object> body, Authentication auth);
}
