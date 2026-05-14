
package com.vaccine.service;

import com.vaccine.entity.Vaccine;
import com.vaccine.repository.VaccineRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.*;

@Service
public class VaccineService {

    @Autowired
    private VaccineRepo repo;

    public Vaccine save(Vaccine v) {
        return repo.save(v);
    }

    public List<Vaccine> getAll() {
        return repo.findAll();
    }

    public void delete(Long id) {
        repo.deleteById(id);
    }

    public Vaccine update(Long id, Vaccine v) {
        v.setId(id);
        return repo.save(v);
    }
}