package com.vaccine.controller;

import com.vaccine.dto.ParentDTO;
import com.vaccine.entity.Parent;
import com.vaccine.service.ParentService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/parent")
public class ParentController {

    @Autowired
    private ParentService service;

    // ✅ REGISTER
    @PostMapping("/register")
    public Parent register(@RequestBody ParentDTO dto) {
        return service.register(dto);
    }

    // ✅ GET ALL
    @GetMapping
    public List<Parent> getAll() {
        return service.getAll();
    }

    // ✅ GET BY ID
    @GetMapping("/{id}")
    public Parent getById(@PathVariable Long id) {
        return service.getById(id);
    }

    // ✅ DELETE
    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}