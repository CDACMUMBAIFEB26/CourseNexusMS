package com.coursenexus.services;

import com.coursenexus.events.EnrollmentEvent;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {
    private final JavaMailSender mailSender;
    private final boolean enabled;
    private final String from;

    public EmailService(JavaMailSender mailSender, @Value("${coursenexus.email.enabled:false}") boolean enabled,
            @Value("${spring.mail.username:}") String from) {
        this.mailSender = mailSender;
        this.enabled = enabled;
        this.from = from;
    }

    public void sendEnrollmentEmail(EnrollmentEvent event) {
        if (!enabled) {
            return;
        }
        String verb = "ENROLLED".equals(event.action()) ? "enrolled in" : "unenrolled from";
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(from);
        message.setTo(event.studentEmail());
        message.setSubject("CourseNexus: " + event.action().toLowerCase() + " - " + event.courseName());
        message.setText("Hello " + event.studentName() + ",\n\nYou have successfully " + verb + " the course: "
                + event.courseName() + ".\n\nRegards,\nCourseNexus Team");
        mailSender.send(message);
    }
}
