package com.coursenexus.async;

import com.coursenexus.events.EnrollmentEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class EnrollmentEventPublisher {
    private static final Logger log = LoggerFactory.getLogger(EnrollmentEventPublisher.class);
    private static final String ROUTING_KEY = "enrollment.changed";
    private final RabbitTemplate rabbitTemplate;
    private final String exchangeName;

    public EnrollmentEventPublisher(RabbitTemplate rabbitTemplate,
            @Value("${coursenexus.rabbitmq.enrollment.exchange}") String exchangeName) {
        this.rabbitTemplate = rabbitTemplate;
        this.exchangeName = exchangeName;
    }

    public void publish(int userId, String studentName, String studentEmail, int courseId, String courseName,
            String action) {
        rabbitTemplate.convertAndSend(exchangeName, ROUTING_KEY,
                new EnrollmentEvent(userId, studentName, studentEmail, courseId, courseName, action));
        log.info("Published {} enrollment event for user {} and course {}", action, userId, courseId);
    }
}
