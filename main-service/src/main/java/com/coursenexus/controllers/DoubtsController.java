package com.coursenexus.controllers;

import com.coursenexus.models.Doubt;
import com.coursenexus.services.IDoubtService;
import java.util.List;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/doubts")
public class DoubtsController {
    private final IDoubtService IDoubtService;

    public DoubtsController(IDoubtService IDoubtService) {
        this.IDoubtService = IDoubtService;
    }

    @GetMapping("/course/{courseId}")
    public List<Doubt> list(@PathVariable int courseId) {
        return IDoubtService.getDoubtsByCourseId(courseId);
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Map<String, Object> body, Authentication a) {
        return IDoubtService.createDoubt(body, a);
    }

    @PostMapping("/{id}/reply")
    public ResponseEntity<?> reply(@PathVariable int id, @RequestBody Map<String, Object> body, Authentication a) {
        return IDoubtService.replyDoubt(id, body, a);
    }
}
