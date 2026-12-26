package com.nudge.config;
import com.nudge.api.FollowUpRequest;
import com.nudge.domain.*;
import com.nudge.repository.FollowUpRepository;
import com.nudge.service.FollowUpService;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import java.time.LocalDate;

@Configuration
@ConditionalOnProperty(name = "nudge.demo-data", havingValue = "true")
public class DemoData {
    @Bean ApplicationRunner seedDemo(FollowUpRepository repository, FollowUpService service) {
        return args -> {
            if (repository.count() != 0) return;
            LocalDate today = LocalDate.now();
            service.create(new FollowUpRequest("Follow up on product designer application", "Ask about the next steps after submitting the portfolio.", Category.JOB_APPLICATION, "Linear Studio", today.minusDays(2), Priority.HIGH, Status.PENDING));
            service.create(new FollowUpRequest("Send interview thank-you note", "Thank the team for the conversation.", Category.INTERVIEW, "Northstar Labs", today, Priority.HIGH, Status.PENDING));
            service.create(new FollowUpRequest("Confirm project kickoff", "Confirm the agenda and attendees.", Category.MEETING, "Acme Creative", today.plusDays(3), Priority.MEDIUM, Status.PENDING));
            service.create(new FollowUpRequest("Book annual checkup", "Call to schedule an appointment.", Category.PERSONAL, "City Clinic", today.plusDays(7), Priority.LOW, Status.PENDING));
            service.create(new FollowUpRequest("Share updated resume", "Resume shared with the recruiter.", Category.JOB_APPLICATION, "Bright Partners", today.minusDays(1), Priority.MEDIUM, Status.COMPLETED));
        };
    }
}
