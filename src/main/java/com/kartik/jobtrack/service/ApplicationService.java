package com.kartik.jobtrack.service;

import com.kartik.jobtrack.entity.*;
import com.kartik.jobtrack.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ApplicationService {
    private final UserRepository userRepo;
    private final JobRepository jobRepo;
    private final ApplicationRepository appRepo;
    private final StatusHistoryRepository historyRepo;
    private final NoteRepository noteRepo;

    private User user(String email) {
        return userRepo.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
    }

    /** Loads an application and makes sure it belongs to the logged-in user. */
    private JobApplication owned(Long id, User user) {
        JobApplication app = appRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Application not found"));
        if (!app.getUser().getId().equals(user.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not your application");
        }
        return app;
    }

    private void logHistory(JobApplication app, Status oldStatus, Status newStatus) {
        StatusHistory h = new StatusHistory();
        h.setApplication(app);
        h.setOldStatus(oldStatus);
        h.setNewStatus(newStatus);
        historyRepo.save(h);
    }

    @Transactional
    public JobApplication apply(String email, Long jobId) {
        User user = user(email);
        Job job = jobRepo.findById(jobId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Job not found"));
        if (appRepo.existsByUserAndJob(user, job)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Already applied to this job");
        }
        JobApplication app = new JobApplication();
        app.setUser(user);
        app.setJob(job);
        app = appRepo.save(app);
        logHistory(app, null, Status.APPLIED);
        return app;
    }

    public Page<JobApplication> list(String email, Status status, Pageable pageable) {
        User user = user(email);
        return status == null
                ? appRepo.findByUser(user, pageable)
                : appRepo.findByUserAndStatus(user, status, pageable);
    }

    @Transactional
    public JobApplication updateStatus(String email, Long id, Status newStatus) {
        JobApplication app = owned(id, user(email));
        Status old = app.getStatus();
        if (old != newStatus) {
            app.setStatus(newStatus);
            appRepo.save(app);
            logHistory(app, old, newStatus);
        }
        return app;
    }

    public List<StatusHistory> history(String email, Long id) {
        return historyRepo.findByApplicationOrderByChangedAtDesc(owned(id, user(email)));
    }

    public Note addNote(String email, Long id, String content) {
        Note note = new Note();
        note.setApplication(owned(id, user(email)));
        note.setContent(content);
        return noteRepo.save(note);
    }

    public List<Note> notes(String email, Long id) {
        return noteRepo.findByApplicationOrderByCreatedAtDesc(owned(id, user(email)));
    }

    /** Count of applications per status for the dashboard. */
    public Map<String, Long> stats(String email) {
        User user = user(email);
        Map<String, Long> result = new LinkedHashMap<>();
        long total = 0;
        for (Status s : Status.values()) {
            long count = appRepo.countByUserAndStatus(user, s);
            result.put(s.name(), count);
            total += count;
        }
        result.put("TOTAL", total);
        return result;
    }
}
