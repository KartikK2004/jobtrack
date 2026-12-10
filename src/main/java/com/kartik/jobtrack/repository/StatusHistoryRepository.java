package com.kartik.jobtrack.repository;

import com.kartik.jobtrack.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface StatusHistoryRepository extends JpaRepository<StatusHistory, Long> {
    List<StatusHistory> findByApplicationOrderByChangedAtDesc(JobApplication application);
}
