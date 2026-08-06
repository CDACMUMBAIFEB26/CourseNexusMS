package com.coursenexus.repositories;

import com.coursenexus.models.Enrollment;
import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;

public interface IEnrollmentRepository extends JpaRepository<Enrollment, Integer> {
    List<Enrollment> findByUserIdOrderByIdDesc(int userId);

    Optional<Enrollment> findByUserIdAndCourseId(int userId, int courseId);

    boolean existsByUserIdAndCourseId(int userId, int courseId);

    long deleteByUserIdAndCourseId(int userId, int courseId);

    default List<Enrollment> findByUserId(int userId) {
        return findByUserIdOrderByIdDesc(userId);
    }

    default Enrollment findByUserAndCourse(int u, int c) {
        return findByUserIdAndCourseId(u, c).orElse(null);
    }

    default boolean exists(int u, int c) {
        return existsByUserIdAndCourseId(u, c);
    }

    default void create(int u, int c) {
        save(new Enrollment(u, c));
    }

    default boolean delete(int u, int c) {
        return deleteByUserIdAndCourseId(u, c) > 0;
    }
}
