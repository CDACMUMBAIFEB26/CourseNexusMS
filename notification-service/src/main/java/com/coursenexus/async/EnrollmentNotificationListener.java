package com.coursenexus.async;

import com.coursenexus.events.EnrollmentEvent;
import com.coursenexus.services.EmailService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class EnrollmentNotificationListener {
    private static final Logger log = LoggerFactory.getLogger(EnrollmentNotificationListener.class);
    private final EmailService emailService;

    public EnrollmentNotificationListener(EmailService emailService) {
        this.emailService = emailService;
    }

    @RabbitListener(queues = "${coursenexus.rabbitmq.enrollment.queue}")
    public void handle(EnrollmentEvent event) {
        emailService.sendEnrollmentEmail(event);
        log.info("Processed {} notification event {} for {}", event.action(), event.eventId(), event.studentEmail());
    }
}
