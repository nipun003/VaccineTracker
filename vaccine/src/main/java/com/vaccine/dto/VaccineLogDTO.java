package com.vaccine.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

public class VaccineLogDTO {

    private Long childId;
    private Long vaccineId;
    private String date; // ✅ Change to String for flexible parsing
    private String status;

    public Long getChildId() { return childId; }
    public void setChildId(Long childId) { this.childId = childId; }

    public Long getVaccineId() { return vaccineId; }
    public void setVaccineId(Long vaccineId) { this.vaccineId = vaccineId; }

    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    // Helper to get LocalDate safely
    public LocalDate getParsedDate() {
        if (date == null || date.isEmpty()) return LocalDate.now();
        
        // Try multiple formats
        String[] formats = {"yyyy-MM-dd", "dd-MM-yyyy", "dd/MM/yyyy", "ddMMyyyy"};
        for (String f : formats) {
            try {
                return LocalDate.parse(date, DateTimeFormatter.ofPattern(f));
            } catch (Exception e) {}
        }
        return LocalDate.now(); // Fallback
    }

    @Override
    public String toString() {
        return "VaccineLogDTO{childId=" + childId + ", vaccineId=" + vaccineId + ", date='" + date + "'}";
    }
}
