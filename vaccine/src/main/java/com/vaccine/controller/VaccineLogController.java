package com.vaccine.controller;

import com.vaccine.dto.VaccineLogDTO;
import com.vaccine.entity.Child;
import com.vaccine.entity.Vaccine;
import com.vaccine.entity.VaccineLog;
import com.vaccine.repository.ChildRepo;
import com.vaccine.repository.VaccineLogRepo;
import com.vaccine.repository.VaccineRepo;

import java.util.*;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/admin/log")
public class VaccineLogController {

    private static final Logger log = LoggerFactory.getLogger(VaccineLogController.class);

    @Autowired
    private VaccineLogRepo repo;

    @Autowired
    private ChildRepo childRepo;

    @Autowired
    private VaccineRepo vaccineRepo;

    @GetMapping("/filter")
    public List<VaccineLog> filter(
            @RequestParam(required = false) Long childId,
            @RequestParam(required = false) String status
    ) {
        List<VaccineLog> logs;
        if (childId != null) {
            logs = repo.findByChildId(childId);
        } else if (status != null) {
            logs = repo.findByStatus(status);
        } else {
            logs = repo.findAll();
        }

        return logs.stream()
                .sorted((a, b) -> {
                    if (a.getDate() == null || b.getDate() == null) return 0;
                    return b.getDate().compareTo(a.getDate());
                })
                .collect(Collectors.toList());
    }

    @PostMapping("/add")
    @Transactional
    public ResponseEntity<?> addLog(@RequestBody VaccineLogDTO dto) {
        log.info(">>> ATTEMPTING TO ADD VACCINE LOG: Child={}, Vaccine={}, Date={}", 
            dto.getChildId(), dto.getVaccineId(), dto.getDate());
        
        if (dto.getChildId() == null || dto.getVaccineId() == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Missing Child ID or Vaccine ID"));
        }

        try {
            Child child = childRepo.findById(dto.getChildId())
                    .orElseThrow(() -> new RuntimeException("Child not found"));
            Vaccine vaccine = vaccineRepo.findById(dto.getVaccineId())
                    .orElseThrow(() -> new RuntimeException("Vaccine not found"));

            VaccineLog record = new VaccineLog();
            record.setChild(child);
            record.setVaccine(vaccine);
            record.setDate(dto.getParsedDate());
            record.setAgeMonths(vaccine.getAgeMonths());
            record.setStatus("PENDING");

            VaccineLog saved = repo.saveAndFlush(record);
            
            if (saved == null || saved.getId() == null) {
                throw new RuntimeException("Database failed to generate an ID for the new record.");
            }

            log.info("SUCCESS! Record saved with ID: {}", saved.getId());

            Map<String, Object> result = new LinkedHashMap<>();
            result.put("id", saved.getId());
            result.put("status", saved.getStatus());
            result.put("date", saved.getDate().toString());
            result.put("childName", child.getChildName());
            result.put("vaccineName", vaccine.getVaccineName());
            
            return ResponseEntity.status(HttpStatus.CREATED).body(result);

        } catch (Exception e) {
            log.error("EXCEPTION while adding vaccine log: ", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/complete/{id}")
    @Transactional
    public ResponseEntity<?> markCompleted(@PathVariable Long id) {
        try {
            VaccineLog record = repo.findById(id).orElseThrow();
            record.setStatus("COMPLETED");
            repo.save(record);
            return ResponseEntity.ok(Map.of("id", id, "status", "COMPLETED"));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(e.getMessage());
        }
    }
}