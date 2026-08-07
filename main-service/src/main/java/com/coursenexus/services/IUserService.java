package com.coursenexus.services;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.multipart.MultipartFile;

import com.coursenexus.models.User;

public interface IUserService {
    List<User> getAllUsers();

    ResponseEntity<?> getUserById(int id);

    ResponseEntity<?> getUserByEmail(String email);

    ResponseEntity<?> updateUser(int id, Map<String, Object> body, Authentication auth);

    ResponseEntity<?> uploadProfileImage(int id, MultipartFile file, Authentication auth) throws Exception;

    ResponseEntity<?> getProfileImage(int id);
}
