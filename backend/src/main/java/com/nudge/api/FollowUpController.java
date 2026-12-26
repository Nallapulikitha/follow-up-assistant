package com.nudge.api;
import com.nudge.domain.*;
import com.nudge.service.FollowUpService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/follow-ups")
public class FollowUpController {
    private final FollowUpService service;
    public FollowUpController(FollowUpService service) { this.service = service; }
    @GetMapping
    public List<FollowUpResponse> list(@RequestParam(required = false) String q,
        @RequestParam(required = false) Category category, @RequestParam(required = false) Priority priority,
        @RequestParam(required = false) Status status, @RequestParam(defaultValue = "dueDate") String sortBy) {
        return service.list(q, category, priority, status, sortBy);
    }
    @GetMapping("/{id}")
    public FollowUpResponse get(@PathVariable Long id) { return service.get(id); }
    @PostMapping
    public ResponseEntity<FollowUpResponse> create(@Valid @RequestBody FollowUpRequest request) {
        FollowUpResponse result = service.create(request);
        return ResponseEntity.created(URI.create("/api/follow-ups/" + result.id())).body(result);
    }
    @PutMapping("/{id}")
    public FollowUpResponse update(@PathVariable Long id, @Valid @RequestBody FollowUpRequest request) {
        return service.update(id, request);
    }
    @PatchMapping("/{id}/status")
    public FollowUpResponse status(@PathVariable Long id, @Valid @RequestBody StatusRequest request) {
        return service.changeStatus(id, request.status());
    }
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) { service.delete(id); return ResponseEntity.noContent().build(); }
}
