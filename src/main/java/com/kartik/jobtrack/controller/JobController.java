package com.kartik.jobtrack.controller;

import com.kartik.jobtrack.entity.Company;
import com.kartik.jobtrack.entity.Job;
import com.kartik.jobtrack.repository.CompanyRepository;
import com.kartik.jobtrack.repository.JobRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/jobs")
@RequiredArgsConstructor
public class JobController {
    private final JobRepository jobRepo;
    private final CompanyRepository companyRepo;

    public record JobRequest(@NotBlank String title, @NotBlank String companyName,
                             String location, String salary, String jobLink) {}

    /** Search by job title or company name, with pagination. */
    @GetMapping
    public Page<Job> search(@RequestParam(defaultValue = "") String q,
                            @RequestParam(defaultValue = "0") int page,
                            @RequestParam(defaultValue = "10") int size) {
        PageRequest pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "postedDate", "id"));
        return jobRepo.findByTitleContainingIgnoreCaseOrCompanyNameContainingIgnoreCase(q, q, pageable);
    }

    @GetMapping("/{id}")
    public Job get(@PathVariable Long id) {
        return jobRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Job not found"));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Job create(@Valid @RequestBody JobRequest req) {
        Company company = companyRepo.findFirstByNameIgnoreCase(req.companyName()).orElseGet(() -> {
            Company c = new Company();
            c.setName(req.companyName());
            c.setLocation(req.location());
            return companyRepo.save(c);
        });
        Job job = new Job();
        job.setTitle(req.title());
        job.setCompany(company);
        job.setLocation(req.location());
        job.setSalary(req.salary());
        job.setJobLink(req.jobLink());
        return jobRepo.save(job);
    }
}
