package com.vaccine.controller;

import com.vaccine.service.DashboardService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/admin")
public class AdminController {

    @Autowired
    private DashboardService service;

    @GetMapping("/dashboard")
    public Map<String, Object> dashboard() {
        return service.adminDashboard();
    }
}