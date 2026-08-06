package com.coursenexus.models;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "enrollments")
public class Enrollment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "Id")
    private Integer id;
    @Column(name = "UserId")
    private Integer userId;
    @Column(name = "CourseId")
    private Integer courseId;
    @Column(name = "EnrolledAt")
    private LocalDateTime enrolledAt;
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "CourseId", referencedColumnName = "CourseId", insertable = false, updatable = false)
    private Course course;

    protected Enrollment() {
    }

    public Enrollment(int userId, int courseId) {
        this.userId = userId;
        this.courseId = courseId;
        enrolledAt = LocalDateTime.now();
    }

    @JsonProperty("id")
    public int id() {
        return id == null ? 0 : id;
    }

    @JsonProperty("userId")
    public int userId() {
        return userId;
    }

    @JsonProperty("course_id")
    public int courseId() {
        return courseId;
    }

    @JsonProperty("enrolledAt")
    public LocalDateTime enrolledAt() {
        return enrolledAt;
    }

    @JsonProperty("course_name")
    public String courseName() {
        return course == null ? null : course.courseName();
    }

    @JsonProperty("p_link")
    public String pLink() {
        return course == null ? null : course.pLink();
    }

    @JsonProperty("instructor")
    public String instructor() {
        return course == null ? null : course.instructor();
    }

    @JsonProperty("course")
    public Course course() {
        return course;
    }
}
