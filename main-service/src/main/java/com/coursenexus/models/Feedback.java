package com.coursenexus.models;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "feedback")
public class Feedback {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "Id")
    private Integer id;
    @Column(name = "CourseId")
    private Integer courseId;
    @Column(name = "UserId")
    private Integer userId;
    @Column(name = "Rating")
    private Integer rating;
    @Column(name = "Comment")
    private String comment;
    @Column(name = "CreatedAt")
    private LocalDateTime createdAt;
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "UserId", referencedColumnName = "Id", insertable = false, updatable = false)
    private User user;

    protected Feedback() {
    }

    public Feedback(int c, int u, int r, String comment) {
        courseId = c;
        userId = u;
        rating = r;
        this.comment = comment;
        createdAt = LocalDateTime.now();
    }

    public int id() {
        return id == null ? 0 : id;
    }

    public int courseId() {
        return courseId;
    }

    public int userId() {
        return userId;
    }

    public String username() {
        return user == null ? null : user.username();
    }

    public int rating() {
        return rating;
    }

    public String comment() {
        return comment;
    }

    public LocalDateTime createdAt() {
        return createdAt;
    }

    public void update(int r, String c) {
        rating = r;
        comment = c;
        createdAt = LocalDateTime.now();
    }
}
