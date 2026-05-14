package com.vaccine.service;

import com.vaccine.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.*;

@Service
public class DashboardService {

    @Autowired private ChildRepo childRepo;
    @Autowired private VaccineRepo vaccineRepo;
    @Autowired private VaccineLogRepo logRepo;

    @Autowired
    private ScheduleService scheduleService; // ✅ FIX

    public Map<String, Object> adminDashboard() {

        Map<String, Object> map = new HashMap<>();

        map.put("totalChildren", childRepo.count());
        map.put("totalVaccines", vaccineRepo.count());
        map.put("completed", logRepo.findByStatus("COMPLETED").size());
        map.put("overdue", logRepo.findByDateBeforeAndStatus(LocalDate.now(), "PENDING").size());
        map.put("upcoming", scheduleService.getUpcoming().size());

        return map;
    }
}