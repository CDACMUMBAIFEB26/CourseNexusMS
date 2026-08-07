package com.coursenexus.services;

import java.util.Base64;
import java.util.List;
import java.util.Map;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.coursenexus.models.User;
import com.coursenexus.repositories.IUserRepository;

@Service
public class UserServiceImpl implements IUserService {
    private final IUserRepository IUserRepository;

    public UserServiceImpl(IUserRepository IUserRepository) {
        this.IUserRepository = IUserRepository;
    }

    @Override
    public List<User> getAllUsers() {
        return IUserRepository.findAll();
    }

    @Override
    public ResponseEntity<?> getUserById(int id) {
        User user = IUserRepository.findById(id);
        if (user == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(user);
    }

    @Override
    public ResponseEntity<?> getUserByEmail(String email) {
        User user = IUserRepository.findByEmail(email);
        if (user == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(user);
    }

    @Override
    public ResponseEntity<?> updateUser(int id, Map<String, Object> body, Authentication auth) {
        int signedInUserId = getSignedInUserId(auth);
        String role = getRole(auth);

        if (signedInUserId != id && !"ROLE_ADMIN".equals(role)) {
            return ResponseEntity.status(403).body(Map.of("error", "Access denied"));
        }

        User existing = IUserRepository.findById(id);
        if (existing == null) {
            return ResponseEntity.notFound().build();
        }

        String username = str(body, "username", existing.username());
        String email = str(body, "email", existing.email());
        String mobile = str(body, "mobileNumber", existing.mobileNumber());
        String dob = str(body, "dob", existing.dob());
        String gender = str(body, "gender", existing.gender());
        String location = str(body, "location", existing.location());
        String profession = str(body, "profession", existing.profession());
        String linkedin = str(body, "linkedin_url", existing.linkedinUrl());
        String github = str(body, "github_url", existing.githubUrl());
        String updatedRole = "ROLE_ADMIN".equals(role) ? str(body, "role", existing.role()) : existing.role();
        Boolean isActive = "ROLE_ADMIN".equals(role) && body.containsKey("isActive")
                ? Boolean.TRUE.equals(body.get("isActive")) : existing.isActive();

        IUserRepository.update(id, username, email, mobile, dob, gender, location, profession, linkedin, github,
                updatedRole, isActive);
        return getUserById(id);
    }

    @Override
    public ResponseEntity<?> uploadProfileImage(int id, MultipartFile file, Authentication auth) throws Exception {
        int signedInUserId = getSignedInUserId(auth);
        String role = getRole(auth);

        if (signedInUserId != id && !"ROLE_ADMIN".equals(role)) {
            return ResponseEntity.status(403).body(Map.of("error", "Access denied"));
        }

        String base64 = Base64.getEncoder().encodeToString(file.getBytes());
        IUserRepository.updateProfileImage(id, base64);
        return ResponseEntity.ok().build();
    }

    @Override
    public ResponseEntity<?> getProfileImage(int id) {
        User user = IUserRepository.findById(id);
        if (user == null || user.profileImage() == null || user.profileImage().isBlank()) {
            return ResponseEntity.notFound().build();
        }
        byte[] bytes = Base64.getDecoder().decode(user.profileImage());
        return ResponseEntity.ok().contentType(MediaType.IMAGE_JPEG).body(bytes);
    }

    private static int getSignedInUserId(Authentication auth) {
        try {
            return Integer.parseInt(auth.getName());
        } catch (Exception e) {
            return 0;
        }
    }

    private static String getRole(Authentication auth) {
        return auth == null ? "" : auth.getAuthorities().stream().findFirst().map(a -> a.getAuthority()).orElse("");
    }

    private static String str(Map<String, Object> body, String key, String defaultValue) {
        if (body.containsKey(key) && body.get(key) != null) {
            return String.valueOf(body.get(key));
        }
        return defaultValue;
    }
}
