package com.vaccine.controller;

import com.vaccine.dto.HospitalDTO;
import com.vaccine.entity.Hospital;
import com.vaccine.service.HospitalService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/hospital")
public class HospitalController {

    @Autowired
    private HospitalService service;

    @PostMapping("/register")
    public Hospital register(@RequestBody HospitalDTO dto) {
        return service.register(dto); // ✅ THIS SAVES TO DB
    }
}