package com.nudge;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.nudge.repository.FollowUpRepository;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import java.time.LocalDate;
import java.util.Map;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class FollowUpApiTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired FollowUpRepository repository;
    @BeforeEach void reset() { repository.deleteAll(); }
    private Map<String, Object> sample(String title) {
        return Map.of("title", title, "description", "Notes", "category", "INTERVIEW",
            "contact", "Acme", "dueDate", LocalDate.now().toString(), "priority", "HIGH", "status", "PENDING");
    }
    @Test void fullLifecycle() throws Exception {
        String body = mvc.perform(post("/api/follow-ups").contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(sample("Interview"))))
            .andExpect(status().isCreated()).andExpect(jsonPath("$.createdAt").exists()).andReturn().getResponse().getContentAsString();
        long id = json.readTree(body).get("id").asLong();
        mvc.perform(get("/api/follow-ups/{id}", id)).andExpect(status().isOk()).andExpect(jsonPath("$.title").value("Interview"));
        mvc.perform(put("/api/follow-ups/{id}", id).contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(sample("Updated"))))
            .andExpect(status().isOk()).andExpect(jsonPath("$.title").value("Updated"));
        mvc.perform(patch("/api/follow-ups/{id}/status", id).contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"COMPLETED\"}"))
            .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("COMPLETED"));
        mvc.perform(get("/api/follow-ups").param("q", "acme").param("category", "INTERVIEW").param("status", "COMPLETED"))
            .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(1));
        mvc.perform(get("/api/follow-ups").param("priority", "LOW")).andExpect(jsonPath("$.length()").value(0));
        mvc.perform(delete("/api/follow-ups/{id}", id)).andExpect(status().isNoContent());
        mvc.perform(get("/api/follow-ups/{id}", id)).andExpect(status().isNotFound());
    }
    @Test void rejectsInvalidInput() throws Exception {
        mvc.perform(post("/api/follow-ups").contentType(MediaType.APPLICATION_JSON).content("{}"))
            .andExpect(status().isBadRequest()).andExpect(jsonPath("$.fields.title").exists());
        mvc.perform(get("/api/follow-ups").param("category", "INVALID")).andExpect(status().isBadRequest());
        mvc.perform(get("/api/follow-ups").param("sortBy", "invalid")).andExpect(status().isBadRequest());
    }
}
