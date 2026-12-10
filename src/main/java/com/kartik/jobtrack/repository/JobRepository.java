package com.kartik.jobtrack.repository;

import com.kartik.jobtrack.entity.Job;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface JobRepository extends JpaRepository<Job, Long> {
    Page<Job> findByTitleContainingIgnoreCaseOrCompanyNameContainingIgnoreCase(
            String title, String companyName, Pageable pageable);
}
