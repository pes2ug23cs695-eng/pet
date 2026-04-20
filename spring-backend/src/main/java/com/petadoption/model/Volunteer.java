package com.petadoption.model;

import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

@Entity
@Table(name = "volunteers")
@DiscriminatorValue("volunteer")
public class Volunteer extends User {
    private String skills;
    private String availability;

    @PrePersist
    public void applyDefaults() {
        setRole("volunteer");
        if (getApproved() == null) {
            setApproved(false);
        }
    }

    public String getSkills() {
        return skills;
    }

    public void setSkills(String skills) {
        this.skills = skills;
    }

    public String getAvailability() {
        return availability;
    }

    public void setAvailability(String availability) {
        this.availability = availability;
    }
}
