package com.nudge.api;
import com.nudge.domain.Status;
import jakarta.validation.constraints.NotNull;
public record StatusRequest(@NotNull Status status) {}
