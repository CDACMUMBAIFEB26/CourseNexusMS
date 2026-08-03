package com.coursenexus.async;

import org.springframework.amqp.core.TopicExchange;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
class EnrollmentRabbitConfiguration {
    @Bean
    TopicExchange enrollmentExchange(@Value("${coursenexus.rabbitmq.enrollment.exchange}") String exchangeName) {
        return new TopicExchange(exchangeName);
    }

    @Bean
    MessageConverter messageConverter() {
        return new Jackson2JsonMessageConverter();
    }
}
