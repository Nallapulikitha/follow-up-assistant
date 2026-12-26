package com.nudge.api;
import com.nudge.domain.*;
import java.time.Instant;
import java.time.LocalDate;
public record FollowUpResponse(Long id, String title, String description, Category category,
    String contact, LocalDate dueDate, Priority priority, Status status, Instant createdAt) {
    public static FollowUpResponse from(FollowUp f) {
        return new FollowUpResponse(f.getId(), f.getTitle(), f.getDescription(), f.getCategory(),
            f.getContact(), f.getDueDate(), f.getPriority(), f.getStatus(), f.getCreatedAt());
    }
}
