package com.vaccine.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "vaccine_log") // ✅ EXPLICIT TABLE NAME
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class VaccineLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "child_id") // ✅ EXPLICIT COLUMN
    private Child child;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "vaccine_id") // ✅ EXPLICIT COLUMN
    private Vaccine vaccine;

    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate date;

    @Column(name = "age_months")
    private int ageMonths;

    private String status = "PENDING";

    // ✅ Manually written to bypass all Lombok processing issues
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Child getChild() { return child; }
    public void setChild(Child child) { this.child = child; }

    public Vaccine getVaccine() { return vaccine; }
    public void setVaccine(Vaccine vaccine) { this.vaccine = vaccine; }

    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }

    public int getAgeMonths() { return ageMonths; }
    public void setAgeMonths(int ageMonths) { this.ageMonths = ageMonths; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}