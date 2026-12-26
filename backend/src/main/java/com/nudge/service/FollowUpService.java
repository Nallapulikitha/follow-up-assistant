package com.nudge.service;
import com.nudge.api.*;
import com.nudge.domain.*;
import com.nudge.repository.FollowUpRepository;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import java.util.List;
import java.util.Locale;

@Service
@Transactional
public class FollowUpService {
    private final FollowUpRepository repository;
    public FollowUpService(FollowUpRepository repository) { this.repository = repository; }

    @Transactional(readOnly = true)
    public List<FollowUpResponse> list(String query, Category category, Priority priority, Status status, String sortBy) {
        if (!List.of("dueDate", "createdAt").contains(sortBy)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "sortBy must be dueDate or createdAt");
        }
        Specification<FollowUp> spec = (root, criteria, cb) -> cb.conjunction();
        if (query != null && !query.isBlank()) {
            String term = "%" + query.trim().toLowerCase(Locale.ROOT).replace("!", "!!").replace("%", "!%").replace("_", "!_") + "%";
            spec = spec.and((root, criteria, cb) -> cb.or(
                cb.like(cb.lower(root.get("title")), term, '!'),
                cb.like(cb.lower(root.get("contact")), term, '!')));
        }
        if (category != null) spec = spec.and((root, criteria, cb) -> cb.equal(root.get("category"), category));
        if (priority != null) spec = spec.and((root, criteria, cb) -> cb.equal(root.get("priority"), priority));
        if (status != null) spec = spec.and((root, criteria, cb) -> cb.equal(root.get("status"), status));
        Sort sort = sortBy.equals("createdAt") ? Sort.by(Sort.Direction.DESC, "createdAt", "id")
            : Sort.by("dueDate").ascending().and(Sort.by("id").descending());
        return repository.findAll(spec, sort).stream().map(FollowUpResponse::from).toList();
    }
    @Transactional(readOnly = true)
    public FollowUpResponse get(Long id) { return FollowUpResponse.from(find(id)); }
    public FollowUpResponse create(FollowUpRequest request) {
        FollowUp entity = new FollowUp();
        copy(request, entity);
        return FollowUpResponse.from(repository.save(entity));
    }
    public FollowUpResponse update(Long id, FollowUpRequest request) {
        FollowUp entity = find(id);
        copy(request, entity);
        return FollowUpResponse.from(entity);
    }
    public FollowUpResponse changeStatus(Long id, Status status) {
        FollowUp entity = find(id);
        entity.setStatus(status);
        return FollowUpResponse.from(entity);
    }
    public void delete(Long id) { repository.delete(find(id)); }
    private FollowUp find(Long id) {
        return repository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Follow-up not found"));
    }
    private void copy(FollowUpRequest r, FollowUp f) {
        f.setTitle(r.title().trim());
        f.setDescription(r.description() == null ? "" : r.description().trim());
        f.setCategory(r.category());
        f.setContact(r.contact().trim());
        f.setDueDate(r.dueDate());
        f.setPriority(r.priority());
        f.setStatus(r.status());
    }
}
