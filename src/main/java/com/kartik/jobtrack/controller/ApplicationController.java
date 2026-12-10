package com.kartik.jobtrack.controller;

import com.kartik.jobtrack.entity.*;
import com.kartik.jobtrack.service.ApplicationService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/applications")
@RequiredArgsConstructor
public class ApplicationController {
    private final ApplicationService service;

    public record ApplyRequest(@NotNull Long jobId) {}
    public record StatusRequest(@NotNull Status status) {}
    public record NoteRequest(@NotBlank String content) {}

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public JobApplication apply(Authentication auth, @Valid @RequestBody ApplyRequest req) {
        return service.apply(auth.getName(), req.jobId());
    }

    @GetMapping
    public Page<JobApplication> list(Authentication auth,
                                     @RequestParam(required = false) Status status,
                                     @RequestParam(defaultValue = "0") int page,
                                     @RequestParam(defaultValue = "10") int size) {
        PageRequest pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "appliedDate", "id"));
        return service.list(auth.getName(), status, pageable);
    }

    @PutMapping("/{id}/status")
    public JobApplication updateStatus(Authentication auth, @PathVariable Long id,
                                       @Valid @RequestBody StatusRequest req) {
        return service.updateStatus(auth.getName(), id, req.status());
    }

    @GetMapping("/{id}/history")
    public List<StatusHistory> history(Authentication auth, @PathVariable Long id) {
        return service.history(auth.getName(), id);
    }

    @PostMapping("/{id}/notes")
    @ResponseStatus(HttpStatus.CREATED)
    public Note addNote(Authentication auth, @PathVariable Long id, @Valid @RequestBody NoteRequest req) {
        return service.addNote(auth.getName(), id, req.content());
    }

    @GetMapping("/{id}/notes")
    public List<Note> notes(Authentication auth, @PathVariable Long id) {
        return service.notes(auth.getName(), id);
    }

    @GetMapping("/stats")
    public Map<String, Long> stats(Authentication auth) {
        return service.stats(auth.getName());
    }
}
