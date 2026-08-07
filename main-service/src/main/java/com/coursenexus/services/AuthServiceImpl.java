package com.coursenexus.services;

import java.util.Map;
import java.util.Set;

import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import com.coursenexus.JwtTokenService;
import com.coursenexus.dto.auth.LoginDto;
import com.coursenexus.dto.auth.RegisterDto;
import com.coursenexus.models.User;
import com.coursenexus.repositories.IUserRepository;

@Service
public class AuthServiceImpl implements IAuthService {
    private final IUserRepository users;
    private final JwtTokenService jwt;
    private final BCryptPasswordEncoder passwords = new BCryptPasswordEncoder();

    public AuthServiceImpl(IUserRepository users, JwtTokenService jwt) {
        this.users = users;
        this.jwt = jwt;
    }

    public ResponseEntity<?> register(RegisterDto r) {
        if (blank(r.username) || blank(r.email) || blank(r.password))
            return ResponseEntity.badRequest().body(Map.of("error", "Username, email and password are required"));
        if (users.existsByEmail(r.email))
            return ResponseEntity.badRequest().body(Map.of("error", "User with this email already exists."));
        String role = Set.of("ROLE_STUDENT", "ROLE_INSTRUCTOR", "ROLE_VERIFIER").contains(r.role) ? r.role
                : "ROLE_STUDENT";
        users.save(r.username, r.email, passwords.encode(r.password), value(r.mobileNumber), value(r.dob),
                value(r.gender), value(r.location), value(r.profession), value(r.linkedinUrl), value(r.githubUrl),
                role);
        return ResponseEntity.ok(Map.of("message", "User registered successfully"));
    }

    public ResponseEntity<?> login(LoginDto r) {
        User u = users.findByEmail(r.email);
        if (u == null || !u.isActive() || !passwords.matches(r.password, u.password()))
            return ResponseEntity.status(401).body(Map.of("message", "Invalid email or password"));
        return ResponseEntity.ok(Map.of("data", Map.of("token", jwt.create(u.id(), u.role()), "id", u.id(), "name",
                u.username(), "email", u.email(), "role", u.role())));
    }

    private static boolean blank(String v) {
        return v == null || v.isBlank();
    }

    private static String value(String v) {
        return v == null ? "" : v;
    }
}

