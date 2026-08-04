package com.coursenexus.services;

import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;

public interface IPaymentService {
    ResponseEntity<?> createOrder(Map<String, Object> body, Authentication auth);

    ResponseEntity<?> verifyPayment(Map<String, Object> body, Authentication auth);
}
