package com.vaccine.controller;

import com.vaccine.service.ParentDashboardService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/parent")
public class ParentDashboardController {

    @Autowired
    private ParentDashboardService service;

    @GetMapping("/dashboard/{childId}")
    public Object get(@PathVariable Long childId) {
        return service.getDashboard(childId); // ✅ FIXED
    }
}