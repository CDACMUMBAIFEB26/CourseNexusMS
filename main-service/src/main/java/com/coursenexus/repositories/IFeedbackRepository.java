package com.coursenexus.repositories;

import com.coursenexus.models.Feedback;
import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;

public interface IFeedbackRepository extends JpaRepository<Feedback, Integer> {
    List<Feedback> findByCourseIdOrderByCreatedAtDesc(int courseId);

    Optional<Feedback> findByUserIdAndCourseId(int userId, int courseId);

    default List<Feedback> findByCourseIdWithUsernames(int c) {
        return findByCourseIdOrderByCreatedAtDesc(c);
    }

    default Feedback findByUserAndCourse(int u, int c) {
        return findByUserIdAndCourseId(u, c).orElse(null);
    }

    default void create(int c, int u, int r, String comment) {
        save(new Feedback(c, u, r, comment));
    }

    default void update(int id, int r, String c) {
        Feedback f = findById(id).orElseThrow();
        f.update(r, c);
    }
}
