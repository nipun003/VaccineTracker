package com.vaccine.service;

import com.vaccine.dto.ParentDTO;
import com.vaccine.entity.Parent;
import com.vaccine.repository.ParentRepo;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ParentService {

    @Autowired
    private ParentRepo repo;

    @Autowired
    private PasswordEncoder encoder;

    // ✅ REGISTER PARENT
    public Parent register(ParentDTO dto) {

        // 🔴 Check duplicate email
        if (repo.findByEmail(dto.getEmail()) != null) {
            throw new RuntimeException("Email already exists");
        }

        Parent p = new Parent();
        p.setName(dto.getName());
        p.setEmail(dto.getEmail());
        p.setPassword(encoder.encode(dto.getPassword())); // 🔐 encryption
        p.setContact(dto.getContact());
        p.setAddress(dto.getAddress());

        // ✅ FIX: SET ROLE
        p.setRole("ROLE_PARENT");

        return repo.save(p);
    }

    // ✅ GET ALL
    public List<Parent> getAll() {
        return repo.findAll();
    }

    // ✅ GET BY ID
    public Parent getById(Long id) {
        return repo.findById(id)
                .orElseThrow(() -> new RuntimeException("Parent not found with id: " + id));
    }

    // ✅ UPDATE PARENT
    public Parent update(Long id, ParentDTO dto) {

        Parent p = repo.findById(id)
                .orElseThrow(() -> new RuntimeException("Parent not found with id: " + id));

        p.setName(dto.getName());
        p.setContact(dto.getContact());
        p.setAddress(dto.getAddress());

        // 🔐 Update password only if provided
        if (dto.getPassword() != null && !dto.getPassword().isEmpty()) {
            p.setPassword(encoder.encode(dto.getPassword()));
        }

        return repo.save(p);
    }

    // ✅ DELETE
    public void delete(Long id) {
        Parent p = repo.findById(id)
                .orElseThrow(() -> new RuntimeException("Parent not found with id: " + id));

        repo.delete(p);
    }

    // ✅ GET BY EMAIL
    public Parent getByEmail(String email) {
        return repo.findByEmail(email);
    }
}