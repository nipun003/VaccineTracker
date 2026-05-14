package com.vaccine.service;

import com.vaccine.entity.*;
import com.vaccine.repository.*;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class ScheduleService {

    @Autowired
    private VaccineLogRepo logRepo;

    @Autowired
    private VaccineRepo vaccineRepo;

    // ✅ Generate schedule when child is added
    public void generateSchedule(Child child) {

        List<Vaccine> vaccines = vaccineRepo.findAll();

        for (Vaccine v : vaccines) {

            LocalDate dob = child.getDob();
            LocalDate vaccineDate = dob.plusMonths(v.getAgeMonths());

            VaccineLog log = new VaccineLog();
            log.setChild(child);
            log.setVaccine(v);
            log.setDate(vaccineDate);
            log.setAgeMonths(v.getAgeMonths());
            log.setStatus("PENDING");

            logRepo.save(log);
        }
    }

    // ✅ Upcoming vaccines (next 30 days)
    public List<VaccineLog> getUpcoming() {
        LocalDate today = LocalDate.now();
        LocalDate next30 = today.plusDays(30);
        return logRepo.findByDateBetween(today, next30);
    }

    // ✅ Overdue vaccines
    public List<VaccineLog> getOverdue() {
        return logRepo.findByDateBeforeAndStatus(LocalDate.now(), "PENDING");
    }

    // ✅ Completed vaccines
    public List<VaccineLog> getCompleted() {
        return logRepo.findByStatus("COMPLETED");
    }
}