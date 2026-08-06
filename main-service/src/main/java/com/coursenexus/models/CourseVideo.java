package com.coursenexus.models;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;

@Entity
@Table(name = "course_videos")
public class CourseVideo {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "Id")
    private Integer id;
    @Column(name = "CourseId")
    private Integer courseId;
    @Column(name = "Title")
    private String title;
    @Column(name = "VideoUrl")
    private String videoUrl;
    @Column(name = "OrderIndex")
    private Integer orderIndex;
    @Column(name = "DurationMinutes")
    private Integer durationMinutes;

    protected CourseVideo() {
    }

    public CourseVideo(int courseId, String title, String videoUrl, int orderIndex, int durationMinutes) {
        this.courseId = courseId;
        this.title = title;
        this.videoUrl = videoUrl;
        this.orderIndex = orderIndex;
        this.durationMinutes = durationMinutes;
    }

    @JsonProperty("id")
    public int id() {
        return id == null ? 0 : id;
    }

    @JsonProperty("courseId")
    public int courseId() {
        return courseId;
    }

    @JsonProperty("title")
    public String title() {
        return title;
    }

    @JsonProperty("videoUrl")
    public String videoUrl() {
        return videoUrl;
    }

    @JsonProperty("orderIndex")
    public int orderIndex() {
        return orderIndex;
    }

    @JsonProperty("durationMinutes")
    public int durationMinutes() {
        return durationMinutes;
    }

    public void update(String t, String u, int o, int d) {
        title = t;
        videoUrl = u;
        orderIndex = o;
        durationMinutes = d;
    }
}
