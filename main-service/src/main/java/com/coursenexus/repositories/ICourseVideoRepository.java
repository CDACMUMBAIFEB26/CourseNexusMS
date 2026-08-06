package com.coursenexus.repositories;

import com.coursenexus.models.CourseVideo;
import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ICourseVideoRepository extends JpaRepository<CourseVideo, Integer> {
    boolean existsByCourseId(int courseId);

    List<CourseVideo> findByCourseIdOrderByOrderIndexAscIdAsc(int courseId);

    default List<CourseVideo> findByCourseId(int id) {
        return findByCourseIdOrderByOrderIndexAscIdAsc(id);
    }

    default CourseVideo findById(int id) {
        return findById(Integer.valueOf(id)).orElse(null);
    }

    default int create(int c, String t, String u, int o, int d) {
        return save(new CourseVideo(c, t, u, o, d)).id();
    }

    default boolean update(int id, String t, String u, int o, int d) {
        CourseVideo v = findById(id);
        if (v == null)
            return false;
        v.update(t, u, o, d);
        return true;
    }

    default boolean delete(int id) {
        if (!existsById(id))
            return false;
        deleteById(id);
        return true;
    }
}
