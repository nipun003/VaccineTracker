package com.vaccine.controller;

import com.vaccine.entity.Vaccine;
import com.vaccine.service.VaccineService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/vaccine")
public class VaccineController {

    @Autowired
    private VaccineService service;

    @PostMapping
    public Vaccine add(@RequestBody Vaccine v) {
        return service.save(v);
    }

    @GetMapping
    public List<Vaccine> getAll() {
        return service.getAll();
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }

    // ✅ FIXED UPDATE API
    @PutMapping("/{id}")
    public Vaccine update(@PathVariable Long id, @RequestBody Vaccine v) {
        return service.update(id, v);
    }
}