package com.coursenexus.models;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "courses")
public class Course {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "CourseId")
    private Integer courseId;
    @Column(name = "CourseName")
    private String courseName;
    @Column(name = "Instructor")
    private String instructor;
    @Column(name = "Price")
    private BigDecimal price;
    @Column(name = "Description")
    private String description;
    @Column(name = "YLink")
    private String yLink;
    @Column(name = "PLink")
    private String pLink;
    @Column(name = "Category")
    private String category;
    @Column(name = "Status")
    private String status;
    @Column(name = "VerificationNotes")
    private String verificationNotes;
    @Column(name = "InstructorId")
    private Integer instructorId;
    @Column(name = "CreatedAt")
    private LocalDateTime createdAt;

    protected Course() {
    }

    public Course(String courseName, String instructor, BigDecimal price, String description, String yLink,
            String pLink, String category, String status, int instructorId) {
        this.courseName = courseName;
        this.instructor = instructor;
        this.price = price;
        this.description = description;
        this.yLink = yLink;
        this.pLink = pLink;
        this.category = category;
        this.status = status;
        this.instructorId = instructorId;
        this.createdAt = LocalDateTime.now();
    }

    @JsonProperty("course_id")
    public int courseId() {
        return courseId == null ? 0 : courseId;
    }

    @JsonProperty("course_name")
    public String courseName() {
        return courseName;
    }

    @JsonProperty("instructor")
    public String instructor() {
        return instructor;
    }

    @JsonProperty("price")
    public BigDecimal price() {
        return price;
    }

    @JsonProperty("description")
    public String description() {
        return description;
    }

    @JsonProperty("y_link")
    public String yLink() {
        return yLink;
    }

    @JsonProperty("p_link")
    public String pLink() {
        return pLink;
    }

    @JsonProperty("category")
    public String category() {
        return category;
    }

    @JsonProperty("status")
    public String status() {
        return status;
    }

    @JsonProperty("verificationNotes") public String verificationNotes() {
        return verificationNotes;
    }

    @JsonProperty("instructorId") public int instructorId() {
        return instructorId == null ? 0 : instructorId;
    }

    @JsonProperty("createdAt") public LocalDateTime createdAt() {
        return createdAt;
    }

    public void update(String n, String i, BigDecimal p, String d, String y, String pl, String c, int instructorId) {
        courseName = n;
        instructor = i;
        price = p;
        description = d;
        yLink = y;
        pLink = pl;
        category = c;
        this.instructorId = instructorId;
    }

    public void updateStatus(String s, String notes) {
        status = s;
        verificationNotes = notes;
    }
}
