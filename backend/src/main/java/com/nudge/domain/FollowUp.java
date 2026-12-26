package com.nudge.domain;
import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "follow_ups")
public class FollowUp {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 160)
    private String title;
    @Column(nullable = false, length = 2000)
    private String description;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 32)
    private Category category;
    @Column(nullable = false, length = 160)
    private String contact;
    @Column(name = "due_date", nullable = false)
    private LocalDate dueDate;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 16)
    private Priority priority;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 16)
    private Status status;
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;
    @PrePersist void setCreatedAt() { if (createdAt == null) createdAt = Instant.now(); }
    public Long getId() { return id; }
    public String getTitle() { return title; }
    public void setTitle(String value) { title = value; }
    public String getDescription() { return description; }
    public void setDescription(String value) { description = value; }
    public Category getCategory() { return category; }
    public void setCategory(Category value) { category = value; }
    public String getContact() { return contact; }
    public void setContact(String value) { contact = value; }
    public LocalDate getDueDate() { return dueDate; }
    public void setDueDate(LocalDate value) { dueDate = value; }
    public Priority getPriority() { return priority; }
    public void setPriority(Priority value) { priority = value; }
    public Status getStatus() { return status; }
    public void setStatus(Status value) { status = value; }
    public Instant getCreatedAt() { return createdAt; }
}
