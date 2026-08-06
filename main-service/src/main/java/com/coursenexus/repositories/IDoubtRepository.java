package com.coursenexus.repositories;

import com.coursenexus.models.Doubt;
import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;

public interface IDoubtRepository extends JpaRepository<Doubt, Integer> {
    List<Doubt> findByCourseIdOrderByCreatedAtDesc(int courseId);

    default List<Doubt> findByCourseIdWithNames(int courseId) {
        return findByCourseIdOrderByCreatedAtDesc(courseId);
    }

    default Doubt findByIdWithNames(int id) {
        return findById(id).orElse(null);
    }

    default int create(int courseId, int userId, String question) {
        return save(new Doubt(courseId, userId, question)).id();
    }

    default boolean reply(int id, int replierId, String answer) {
        Doubt doubt = findById(id).orElse(null);
        if (doubt == null) {
            return false;
        }
        doubt.reply(replierId, answer);
        return true;
    }
}
