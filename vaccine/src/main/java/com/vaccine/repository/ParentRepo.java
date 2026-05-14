package com.vaccine.repository;

import com.vaccine.entity.Parent;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ParentRepo extends JpaRepository<Parent, Long> {
    Parent findByEmail(String email);
}