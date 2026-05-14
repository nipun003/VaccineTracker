package com.vaccine.repository;

import com.vaccine.entity.Hospital;
import org.springframework.data.jpa.repository.JpaRepository;

public interface HospitalRepo extends JpaRepository<Hospital, Long> {
    Hospital findByEmail(String email);
}