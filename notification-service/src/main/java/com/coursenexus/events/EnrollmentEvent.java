package com.coursenexus.events;

import java.time.LocalDateTime;

public record EnrollmentEvent(String eventId, int userId, String studentName, String studentEmail, int courseId,
        String courseName, String action, LocalDateTime occurredAt) {
}
