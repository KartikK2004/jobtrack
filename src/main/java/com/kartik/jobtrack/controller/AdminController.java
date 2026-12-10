package com.kartik.jobtrack.controller;

import com.kartik.jobtrack.entity.Status;
import com.kartik.jobtrack.entity.User;
import com.kartik.jobtrack.repository.ApplicationRepository;
import com.kartik.jobtrack.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Only users with the ADMIN role can call these (see SecurityConfig). */
@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {
    private final UserRepository userRepo;
    private final ApplicationRepository appRepo;

    @GetMapping("/users")
    public List<User> users() {
        return userRepo.findAll();
    }

    @GetMapping("/stats")
    public Map<String, Long> overallStats() {
        Map<String, Long> result = new LinkedHashMap<>();
        result.put("USERS", userRepo.count());
        for (Status s : Status.values()) {
            result.put(s.name(), appRepo.countByStatus(s));
        }
        result.put("TOTAL_APPLICATIONS", appRepo.count());
        return result;
    }
}
