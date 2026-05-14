package com.vaccine.repository;

import com.vaccine.entity.Vaccine;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VaccineRepo extends JpaRepository<Vaccine, Long> {}