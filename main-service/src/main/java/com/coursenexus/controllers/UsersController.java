package com.coursenexus.controllers;

import com.coursenexus.models.User;
import com.coursenexus.services.IUserService;
import java.util.List;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/users")
public class UsersController {
    private final IUserService IUserService;

    public UsersController(IUserService IUserService) {
        this.IUserService = IUserService;
    }

    @GetMapping
    public List<User> users() {
        return IUserService.getAllUsers();
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> byId(@PathVariable int id) {
        return IUserService.getUserById(id);
    }

    @GetMapping("/details")
    public ResponseEntity<?> details(@RequestParam String email) {
        return IUserService.getUserByEmail(email);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable int id, @RequestBody Map<String, Object> body, Authentication a) {
        return IUserService.updateUser(id, body, a);
    }

    @PostMapping("/{id}/upload-image")
    public ResponseEntity<?> upload(@PathVariable int id, @RequestParam MultipartFile file, Authentication a)
            throws Exception {
        return IUserService.uploadProfileImage(id, file, a);
    }

    @GetMapping("/{id}/profile-image")
    public ResponseEntity<?> image(@PathVariable int id) {
        return IUserService.getProfileImage(id);
    }
}
