package com.coursenexus.models;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "doubts")
public class Doubt {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "Id")
    private Integer id;
    @Column(name = "CourseId")
    private Integer courseId;
    @Column(name = "UserId")
    private Integer userId;
    @Column(name = "Question")
    private String question;
    @Column(name = "Answer")
    private String answer;
    @Column(name = "RepliedBy")
    private Integer repliedBy;
    @Column(name = "CreatedAt")
    private LocalDateTime createdAt;
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "UserId", referencedColumnName = "Id", insertable = false, updatable = false)
    private User student;
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "RepliedBy", referencedColumnName = "Id", insertable = false, updatable = false)
    private User replier;

    protected Doubt() {
    }

    public Doubt(int courseId, int userId, String question) {
        this.courseId = courseId;
        this.userId = userId;
        this.question = question;
        createdAt = LocalDateTime.now();
    }

    public int id() {
        return id == null ? 0 : id;
    }

    public int courseId() {
        return courseId;
    }

    public int courseIdSnake() {
        return courseId;
    }

    public int userId() {
        return userId;
    }

    public String studentName() {
        return student == null ? null : student.username();
    }

    public String question() {
        return question;
    }

    public String answer() {
        return answer;
    }

    public Integer repliedBy() {
        return repliedBy;
    }

    public String replierName() {
        return replier == null ? null : replier.username();
    }

    public LocalDateTime createdAt() {
        return createdAt;
    }

    public void reply(int replierId, String answer) {
        repliedBy = replierId;
        this.answer = answer;
    }
}
