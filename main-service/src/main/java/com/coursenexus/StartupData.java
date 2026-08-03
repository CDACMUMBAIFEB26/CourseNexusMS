package com.coursenexus;

import com.coursenexus.models.Course;
import com.coursenexus.models.CourseVideo;
import com.coursenexus.repositories.ICourseRepository;
import com.coursenexus.repositories.ICourseVideoRepository;
import com.coursenexus.repositories.IUserRepository;
import java.math.BigDecimal;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

@Configuration
class StartupData {
    @Bean
    CommandLineRunner seedCourseNexus(IUserRepository users, ICourseRepository courses, ICourseVideoRepository videos) {
        return args -> {
            BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
            seedUser(users, encoder, "Admin", "admin@coursenexus.com", "Admin@123", "ROLE_ADMIN");
            seedUser(users, encoder, "Instructor", "instructor@coursenexus.com", "Instructor@123", "ROLE_INSTRUCTOR");
            seedUser(users, encoder, "Verifier", "verifier@coursenexus.com", "Verifier@123", "ROLE_VERIFIER");
            seedUser(users, encoder, "Student", "student@coursenexus.com", "Student@123", "ROLE_STUDENT");
            seedCourse(courses, "Java Backend Engineering", "3499", "Web Development",
                    "Learn Java, Spring Boot, REST APIs, persistence, and service-layer design.");
            seedCourse(courses, "Full Stack React and .NET Bootcamp", "4999", "Web Development",
                    "Build production web applications with React, .NET, REST APIs, and authentication.");
            seedCourse(courses, "Python for Data Science", "2999", "Data Science",
                    "Learn Python, NumPy, pandas, visualization, and practical data analysis.");
            seedCourse(courses, "SQL and Database Design", "1999", "Data Science",
                    "Design relational schemas, write reliable queries, and understand normalization.");
            seedCourse(courses, "Cloud DevOps Foundations", "3999", "Cloud",
                    "Learn Linux, Git, Docker, CI/CD, deployments, and monitoring fundamentals.");
            seedCourse(courses, "UI UX Design Essentials", "2499", "Design",
                    "Learn user research, wireframes, visual hierarchy, accessibility, and prototyping.");
            courses.findAll().forEach(course -> seedVideos(videos, course));
        };
    }

    private void seedUser(IUserRepository users, BCryptPasswordEncoder encoder, String name, String email,
            String password, String role) {
        if (!users.existsByEmail(email)) {
            users.save(name, email, encoder.encode(password), "", "", "", "", "", "", "", role);
        } else {
            int id = users.findByEmail(email).id();
            users.update(id, null, null, null, null, null, null, null, null, null, role, null);
            users.updatePassword(id, encoder.encode(password));
        }
    }

    private void seedCourse(ICourseRepository courses, String name, String price, String category, String description) {
        if (!courses.existsByCourseName(name)) {
            courses.save(new Course(name, "CourseNexus Academy", new BigDecimal(price), description,
                    "https://www.youtube.com", "", category, "Approved", 2));
        }
    }

    private void seedVideos(ICourseVideoRepository videos, Course course) {
        if (videos.existsByCourseId(course.courseId()))
            return;
        videos.save(new CourseVideo(course.courseId(), course.courseName() + " - Introduction",
                "https://www.youtube.com/embed/eIrMbAQSU34", 1, 20));
        videos.save(new CourseVideo(course.courseId(), course.courseName() + " - Core Concepts",
                "https://www.youtube.com/embed/SqcY0GlETPk", 2, 35));
        videos.save(new CourseVideo(course.courseId(), course.courseName() + " - Practical Workshop",
                "https://www.youtube.com/embed/rfscVS0vtbw", 3, 40));
    }
}
