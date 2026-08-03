package com.coursenexus.async;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.core.TopicExchange;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
class NotificationRabbitConfiguration {
    @Bean
    TopicExchange enrollmentExchange(@Value("${coursenexus.rabbitmq.enrollment.exchange}") String exchangeName) {
        return new TopicExchange(exchangeName);
    }

    @Bean
    Queue enrollmentNotificationQueue(@Value("${coursenexus.rabbitmq.enrollment.queue}") String queueName) {
        return new Queue(queueName, true);
    }

    @Bean
    Binding enrollmentBinding(Queue enrollmentNotificationQueue, TopicExchange enrollmentExchange) {
        return BindingBuilder.bind(enrollmentNotificationQueue).to(enrollmentExchange).with("enrollment.changed");
    }

    @Bean
    MessageConverter messageConverter() {
        return new Jackson2JsonMessageConverter();
    }
}
