package com.nudge.api;
import com.nudge.domain.*;
import jakarta.validation.constraints.*;
import java.time.LocalDate;
public record FollowUpRequest(
    @NotBlank @Size(max = 160) String title,
    @Size(max = 2000) String description,
    @NotNull Category category,
    @NotBlank @Size(max = 160) String contact,
    @NotNull LocalDate dueDate,
    @NotNull Priority priority,
    @NotNull Status status
) {}
