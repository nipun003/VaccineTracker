package com.vaccine.service;

import com.vaccine.entity.VaccineLog;
import com.vaccine.repository.VaccineLogRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.*;

@Service
public class ParentDashboardService {

    @Autowired
    private VaccineLogRepo repo;

    // ✅ FULL DASHBOARD (BEST)
    public Map<String, Object> getDashboard(Long childId) {

        Map<String, Object> map = new HashMap<>();

        LocalDate today = LocalDate.now();
        LocalDate next30 = today.plusDays(30);

        List<VaccineLog> all = repo.findByChildId(childId);

        // ✅ Upcoming & Overdue (All Pending)
        List<VaccineLog> upcoming = all.stream()
                .filter(v -> !"COMPLETED".equals(v.getStatus()))
                .sorted(Comparator.comparing(VaccineLog::getDate))
                .toList();

        // ✅ Completed History
        List<VaccineLog> history = all.stream()
                .filter(v -> "COMPLETED".equals(v.getStatus()))
                .toList();

        map.put("upcoming", upcoming);
        map.put("history", history);

        return map;
    }
}