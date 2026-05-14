package com.vaccine.controller;

import com.vaccine.dto.ChildDTO;
import com.vaccine.entity.Child;
import com.vaccine.service.ChildService;
import com.vaccine.service.ScheduleService;

import jakarta.validation.Valid;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/child")
public class ChildController {

    @Autowired
    private ChildService service;

    @Autowired
    private ScheduleService scheduleService;

    // ✅ ADD CHILD (DTO + VALIDATION)
    @PostMapping
    public Child add(@Valid @RequestBody ChildDTO dto) {

        Child c = new Child();
        c.setChildName(dto.getChildName());
        c.setParentName(dto.getParentName());
        c.setDob(dto.getDob());
        c.setContact(dto.getContact());
        c.setParentEmail(dto.getParentEmail());
        c.setAddress(dto.getAddress());

        Child saved = service.save(c);

        scheduleService.generateSchedule(saved);

        return saved;
    }

    // ✅ GET ALL CHILDREN
    @GetMapping
    public List<Child> getAll() {
        return service.getAll();
    }

    // ✅ UPDATE CHILD
    @PutMapping("/{id}")
    public Child update(@PathVariable Long id, @RequestBody Child dto) {
        return service.update(id, dto);
    }

    // ✅ DELETE CHILD
    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}