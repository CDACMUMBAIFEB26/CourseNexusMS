package com.coursenexus.businessservice;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.cloud.openfeign.EnableFeignClients;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication(scanBasePackages = "com.coursenexus")
@EnableDiscoveryClient
@EnableFeignClients(basePackages = "com.coursenexus.clients")
@EntityScan(basePackages = "com.coursenexus.models")
@EnableJpaRepositories(basePackages = "com.coursenexus.repositories")
@EnableScheduling
public class BusinessServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(BusinessServiceApplication.class, args);
    }
}
