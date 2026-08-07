package com.coursenexus.services;

import com.coursenexus.models.Doubt;
import com.coursenexus.repositories.IDoubtRepository;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

@Service
public class DoubtServiceImpl implements IDoubtService {
    private final IDoubtRepository IDoubtRepository;

    public DoubtServiceImpl(IDoubtRepository IDoubtRepository) {
        this.IDoubtRepository = IDoubtRepository;
    }

    @Override
    public List<Doubt> getDoubtsByCourseId(int courseId) {
        return IDoubtRepository.findByCourseIdWithNames(courseId);
    }

    @Override
    public ResponseEntity<?> createDoubt(Map<String, Object> body, Authentication auth) {
        int userId = getUserId(auth);
        int courseId = getInt(body, "courseId", 0);
        String question = str(body, "question", "");

        if (question.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Question text cannot be empty."));
        }

        int id = IDoubtRepository.create(courseId, userId, question);
        Doubt doubt = IDoubtRepository.findByIdWithNames(id);
        return ResponseEntity.ok(doubt);
    }

    @Override
    public ResponseEntity<?> replyDoubt(int doubtId, Map<String, Object> body, Authentication auth) {
        if (!isManager(auth)) {
            return ResponseEntity.status(403).body(Map.of("error", "Access denied"));
        }

        int replierId = getUserId(auth);
        String answer = str(body, "answer", "");
        if (answer.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Answer text cannot be empty."));
        }

        if (!IDoubtRepository.reply(doubtId, replierId, answer)) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(IDoubtRepository.findByIdWithNames(doubtId));
    }

    private static int getUserId(Authentication auth) {
        try {
            return Integer.parseInt(auth.getName());
        } catch (Exception e) {
            return 0;
        }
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
