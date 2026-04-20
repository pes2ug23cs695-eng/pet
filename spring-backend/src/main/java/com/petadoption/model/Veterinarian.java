package com.petadoption.model;

import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

@Entity
@Table(name = "veterinarians")
@DiscriminatorValue("vet")
public class Veterinarian extends User {
    private String licenseNo;
    private String specialization;

    @PrePersist
    public void applyDefaults() {
        setRole("vet");
        if (getApproved() == null) {
            setApproved(false);
        }
    }

    public String getLicenseNo() {
        return licenseNo;
    }

    public void setLicenseNo(String licenseNo) {
        this.licenseNo = licenseNo;
    }

    public String getSpecialization() {
        return specialization;
    }

    public void setSpecialization(String specialization) {
        this.specialization = specialization;
    }
}
