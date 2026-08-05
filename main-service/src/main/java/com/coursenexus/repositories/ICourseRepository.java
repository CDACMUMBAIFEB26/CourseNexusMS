package com.coursenexus.repositories;

import com.coursenexus.models.Course;
import java.math.BigDecimal;
import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ICourseRepository extends JpaRepository<Course, Integer> {
    boolean existsByCourseName(String courseName);

    List<Course> findAllByOrderByCourseIdDesc();

    List<Course> findByInstructorIdOrderByCourseIdDesc(int instructorId);

    List<Course> findByStatusOrderByCourseIdDesc(String status);

    default List<Course> findAll() {
        return findAllByOrderByCourseIdDesc();
    }

    default Course findById(int id) {
        return findById(Integer.valueOf(id)).orElse(null);
    }

    default List<Course> findByInstructorId(int id) {
        return findByInstructorIdOrderByCourseIdDesc(id);
    }

    default List<Course> findApproved() {
        return findByStatusOrderByCourseIdDesc("Approved");
    }

    default int create(String n, String i, BigDecimal p, String d, String y, String pl, String c, String s,
            int instructorId) {
        return save(new Course(n, i, p, d, y, pl, c == null || c.isBlank() ? "General" : c, s == null ? "Draft" : s,
                instructorId)).courseId();
    }

    default void update(int id, String n, String i, BigDecimal p, String d, String y, String pl, String c,
            int instructorId) {
        Course course = findById(id);
        if (course != null) {
            course.update(n, i, p, d, y, pl, c, instructorId);
            save(course);
        }
    }

    default void updateStatus(int id, String s, String notes) {
        Course course = findById(id);
        if (course != null) {
            course.updateStatus(s, notes);
            save(course);
        }
    }

    default boolean delete(int id) {
        if (!existsById(id))
            return false;
        deleteById(id);
        return true;
    }
}
