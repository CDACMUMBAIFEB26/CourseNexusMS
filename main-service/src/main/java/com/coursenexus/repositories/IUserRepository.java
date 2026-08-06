package com.coursenexus.repositories;

import org.springframework.data.jpa.repository.JpaRepository;

import com.coursenexus.models.User;

public interface IUserRepository extends JpaRepository<User, Integer> {
    User findByEmail(String email);

    boolean existsByEmail(String email);

    default User findById(int id) {
        return findById(Integer.valueOf(id)).orElse(null);
    }

    default int save(String n, String e, String p, String m, String d, String g, String l, String pr, String li,
            String gi, String r) {
        return save(new User(n, e, p, m, d, g, l, pr, li, gi, r)).id();
    }

    default void update(int id, String n, String e, String m, String d, String g, String l, String pr, String li,
            String gi, String r, Boolean active) {
        User u = findById(id);
        if (u != null) {
            u.update(n, e, m, d, g, l, pr, li, gi, r, active);
            save(u);
        }
    }

    default void updateProfileImage(int id, String image) {
        User u = findById(id);
        if (u != null) {
            u.updateProfileImage(image);
            save(u);
        }
    }

    default void updatePassword(int id, String encodedPassword) {
        User u = findById(id);
        if (u != null) {
            u.updatePassword(encodedPassword);
            save(u);
        }
    }

    default String findPasswordByEmail(String email) {
        User user = findByEmail(email);
        return user == null ? null : user.password();
    }
}
