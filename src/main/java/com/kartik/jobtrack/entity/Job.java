package com.kartik.jobtrack.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Table(name = "jobs")
@Getter @Setter @NoArgsConstructor
public class Job {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @ManyToOne(optional = false)
    @JoinColumn(name = "company_id")
    private Company company;

    private String location;
    private String salary;

    @Column(length = 500)
    private String jobLink;

    private LocalDate postedDate = LocalDate.now();
}
