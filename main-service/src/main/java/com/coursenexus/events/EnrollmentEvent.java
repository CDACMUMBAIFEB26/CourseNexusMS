package com.coursenexus.events;

import java.time.LocalDateTime;
import java.util.UUID;

public record EnrollmentEvent(String eventId, int userId, String studentName, String studentEmail, int courseId,
        String courseName, String action, LocalDateTime occurredAt) {
    public EnrollmentEvent(int userId, String studentName, String studentEmail, int courseId, String courseName,
            String action) {
        this(UUID.randomUUID().toString(), userId, studentName, studentEmail, courseId, courseName, action,
                LocalDateTime.now());
    }
}
