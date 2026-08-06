package com.coursenexus.controllers;

import com.coursenexus.dto.auth.auth.LoginDto;
import com.coursenexus.dto.auth.auth.RegisterDto;
import com.coursenexus.services.IAuthService;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final IAuthService IAuthService;

    public AuthController(IAuthService IAuthService) {
        this.IAuthService = IAuthService;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterDto request) {
        return IAuthService.register(request);
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginDto request) {
        return IAuthService.login(request);
    }

    @PostMapping("/logout")
    public Map<String, String> logout() {
        return Map.of("message", "Logged out successfully");
    }
}
