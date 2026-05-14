package com.vaccine.repository;

import com.vaccine.entity.VaccineLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface VaccineLogRepo extends JpaRepository<VaccineLog, Long> {

    List<VaccineLog> findByDateBetween(LocalDate start, LocalDate end);

    List<VaccineLog> findByStatus(String status);

    List<VaccineLog> findByChildId(Long childId);

    List<VaccineLog> findByDateBeforeAndStatus(LocalDate date, String status);
}