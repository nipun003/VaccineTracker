package com.vaccine.controller;

import com.vaccine.entity.Child;
import com.vaccine.entity.VaccineLog;
import com.vaccine.repository.ChildRepo;
import com.vaccine.repository.VaccineLogRepo;
import com.vaccine.service.PdfService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Collections;

@RestController
@RequestMapping("/report")
public class ReportController {

    @Autowired
    private PdfService pdfService;

    @Autowired
    private ChildRepo childRepo;

    @Autowired
    private VaccineLogRepo logRepo;

    /**
     * Download certificate for all completed vaccines for a child.
     */
    @GetMapping("/certificate/{childId}")
    public ResponseEntity<InputStreamResource> generate(@PathVariable Long childId) {

        Child child = childRepo.findById(childId)
                .orElseThrow(() -> new RuntimeException("Child not found: " + childId));

        // Only include completed/administered logs for this child
        List<VaccineLog> logs = logRepo.findByChildId(childId).stream()
                .filter(l -> "COMPLETED".equalsIgnoreCase(l.getStatus()))
                .toList();

        InputStreamResource file = new InputStreamResource(
                pdfService.generateCertificate(child, logs)
        );

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=certificate_" + child.getChildName().replaceAll("\\s+", "_") + ".pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(file);
    }

    /**
     * Download certificate for a single specific vaccine log (one vaccine taken).
     */
    @GetMapping("/certificate/{childId}/log/{logId}")
    public ResponseEntity<InputStreamResource> generateSingle(
            @PathVariable Long childId,
            @PathVariable Long logId) {

        Child child = childRepo.findById(childId)
                .orElseThrow(() -> new RuntimeException("Child not found: " + childId));

        VaccineLog log = logRepo.findById(logId)
                .orElseThrow(() -> new RuntimeException("Vaccine log not found: " + logId));

        InputStreamResource file = new InputStreamResource(
                pdfService.generateCertificate(child, Collections.singletonList(log))
        );

        String vaccineName = log.getVaccine().getVaccineName().replaceAll("\\s+", "_");

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=certificate_" + vaccineName + ".pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(file);
    }
}