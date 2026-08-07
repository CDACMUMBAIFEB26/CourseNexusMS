package com.coursenexus.models;

import java.time.LocalDateTime;

import com.fasterxml.jackson.annotation.JsonProperty;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;

@Entity
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "Id")
    private Integer id;
    @Column(name = "Username")
    private String username;
    @Column(name = "Email")
    private String email;
    @Column(name = "Password")
    private String password;
    @Column(name = "MobileNumber")
    private String mobileNumber;
    @Column(name = "Dob")
    private String dob;
    @Column(name = "Gender")
    private String gender;
    @Column(name = "Location")
    private String location;
    @Column(name = "Profession")
    private String profession;
    @Column(name = "LinkedinUrl")
    private String linkedinUrl;
    @Column(name = "GithubUrl")
    private String githubUrl;
    @Lob
    @Column(name = "ProfileImage")
    private String profileImage;
    @Column(name = "IsActive")
    private Boolean isActive;
    @Column(name = "Role")
    private String role;
    @Column(name = "CreatedAt")
    private LocalDateTime createdAt;
    @Column(name = "UpdatedAt")
    private LocalDateTime updatedAt;

    protected User() {
    }

    public User(String n, String e, String p, String m, String dob, String g, String l, String pr, String li, String gi,
            String role) {
        username = n;
        email = e;
        password = p;
        mobileNumber = m;
        this.dob = dob;
        gender = g;
        location = l;
        profession = pr;
        linkedinUrl = li;
        githubUrl = gi;
        this.role = role;
        isActive = true;
        createdAt = updatedAt = LocalDateTime.now();
    }

    @JsonProperty("id")
    public int id() {
        return id == null ? 0 : id;
    }

    @JsonProperty("username")
    public String username() {
        return username;
    }

    @JsonProperty("email")
    public String email() {
        return email;
    }

    public String password() {
        return password;
    }

    @JsonProperty("mobileNumber")
    public String mobileNumber() {
        return mobileNumber;
    }

    @JsonProperty("dob")
    public String dob() {
        return dob;
    }

    @JsonProperty("gender")
    public String gender() {
        return gender;
    }

    @JsonProperty("location")
    public String location() {
        return location;
    }

    @JsonProperty("profession")
    public String profession() {
        return profession;
    }

    @JsonProperty("linkedin_url")
    public String linkedinUrl() {
        return linkedinUrl;
    }

    @JsonProperty("github_url")
    public String githubUrl() {
        return githubUrl;
    }

    @JsonProperty("profileImage")
    public String profileImage() {
        return profileImage;
    }

    @JsonProperty("isActive")
    public boolean isActive() {
        return Boolean.TRUE.equals(isActive);
    }

    @JsonProperty("role")
    public String role() {
        return role;
    }

    @JsonProperty("createdAt")
    public LocalDateTime createdAt() {
        return createdAt;
    }

    @JsonProperty("updatedAt")
    public LocalDateTime updatedAt() {
        return updatedAt;
    }

    public void update(String n, String e, String m, String d, String g, String l, String p, String li, String gi,
            String r, Boolean active) {
        username = n != null ? n : username;
        email = e != null ? e : email;
        mobileNumber = m != null ? m : mobileNumber;
        dob = d != null ? d : dob;
        gender = g != null ? g : gender;
        location = l != null ? l : location;
        profession = p != null ? p : profession;
        linkedinUrl = li != null ? li : linkedinUrl;
        githubUrl = gi != null ? gi : githubUrl;
        role = r != null ? r : role;
        isActive = active != null ? active : isActive;
        updatedAt = LocalDateTime.now();
    }

    public void updateProfileImage(String image) {
        profileImage = image;
        updatedAt = LocalDateTime.now();
    }

    public void updatePassword(String encodedPassword) {
        password = encodedPassword;
        updatedAt = LocalDateTime.now();
    }
}

