package com.coursenexus.services;

import org.springframework.http.ResponseEntity;

import com.coursenexus.dto.auth.LoginDto;
import com.coursenexus.dto.auth.RegisterDto;

public interface IAuthService {
    ResponseEntity<?> register(RegisterDto request);

    ResponseEntity<?> login(LoginDto request);
}