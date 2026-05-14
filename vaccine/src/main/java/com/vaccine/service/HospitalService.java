package com.vaccine.service;

import com.vaccine.dto.HospitalDTO;
import com.vaccine.entity.Hospital;
import com.vaccine.repository.HospitalRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class HospitalService {

    @Autowired
    private HospitalRepo repo;

    @Autowired
    private PasswordEncoder encoder;

    public Hospital register(HospitalDTO dto) {

        Hospital h = new Hospital();
        h.setHospitalName(dto.getHospitalName());
        h.setEmail(dto.getEmail());
        h.setPassword(encoder.encode(dto.getPassword())); // 🔐 encrypted

        return repo.save(h);
    }
}