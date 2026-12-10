package com.kartik.jobtrack.repository;

import com.kartik.jobtrack.entity.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ApplicationRepository extends JpaRepository<JobApplication, Long> {
    Page<JobApplication> findByUser(User user, Pageable pageable);
    Page<JobApplication> findByUserAndStatus(User user, Status status, Pageable pageable);
    long countByUserAndStatus(User user, Status status);
    long countByStatus(Status status);
    boolean existsByUserAndJob(User user, Job job);
}
