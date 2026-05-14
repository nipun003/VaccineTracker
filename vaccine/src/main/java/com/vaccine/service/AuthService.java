package com.vaccine.service;

import com.vaccine.config.JwtUtil;
import com.vaccine.entity.*;
import com.vaccine.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    @Autowired private HospitalRepo hospitalRepo;
    @Autowired private ParentRepo parentRepo;
    @Autowired private JwtUtil jwt;

    public String login(String email, String password) {

        Hospital h = hospitalRepo.findByEmail(email);
        if (h != null && h.getPassword().equals(password)) {
            return jwt.generateToken(email, "ADMIN");
        }

        Parent p = parentRepo.findByEmail(email);
        if (p != null && p.getPassword().equals(password)) {
            return jwt.generateToken(email, "PARENT");
        }

        throw new RuntimeException("Invalid Credentials");
    }
}