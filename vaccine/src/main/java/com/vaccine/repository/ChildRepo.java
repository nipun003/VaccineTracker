package com.vaccine.repository;

import com.vaccine.entity.Child;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ChildRepo extends JpaRepository<Child, Long> {}