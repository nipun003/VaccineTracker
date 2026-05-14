package com.vaccine.service;

import com.vaccine.entity.Child;
import com.vaccine.repository.ChildRepo;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ChildService {

    @Autowired
    private ChildRepo repo;

    // ✅ SAVE CHILD
    public Child save(Child c) {
        return repo.save(c);
    }

    // ✅ GET ALL CHILDREN
    public List<Child> getAll() {
        return repo.findAll();
    }

    // ✅ GET CHILD BY ID
    public Child getById(Long id) {
        return repo.findById(id)
                .orElseThrow(() -> new RuntimeException("Child not found"));
    }

    // ✅ UPDATE CHILD
    public Child update(Long id, Child dto) {

        Child c = repo.findById(id)
                .orElseThrow(() -> new RuntimeException("Child not found"));

        c.setChildName(dto.getChildName());
        c.setParentName(dto.getParentName());
        c.setDob(dto.getDob());
        c.setContact(dto.getContact());
        c.setAddress(dto.getAddress());

        return repo.save(c);
    }

    // ✅ DELETE CHILD
    public void delete(Long id) {
        repo.deleteById(id);
    }
}