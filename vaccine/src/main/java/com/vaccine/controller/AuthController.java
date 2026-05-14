package com.vaccine.controller;

import com.vaccine.config.JwtUtil;
import com.vaccine.dto.LoginRequest;
import com.vaccine.entity.Hospital;
import com.vaccine.entity.Parent;
import com.vaccine.repository.HospitalRepo;
import com.vaccine.repository.ParentRepo;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private HospitalRepo hospitalRepo;

    @Autowired
    private ParentRepo parentRepo;

    @Autowired
    private JwtUtil jwt;

    @Autowired
    private PasswordEncoder encoder; // ✅ correct

    @PostMapping("/login")
    public String login(@RequestBody LoginRequest req) {

        // 🏥 Hospital Login
        Hospital h = hospitalRepo.findByEmail(req.getEmail());
        if (h != null && encoder.matches(req.getPassword(), h.getPassword())) {
            return jwt.generateToken(h.getEmail(), "ROLE_ADMIN");
        }

        // 👶 Parent Login
        Parent p = parentRepo.findByEmail(req.getEmail());
        if (p != null && encoder.matches(req.getPassword(), p.getPassword())) {
            return jwt.generateToken(p.getEmail(), "ROLE_PARENT");
        }

        throw new RuntimeException("Invalid Credentials");
    }
}