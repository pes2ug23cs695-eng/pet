package com.petadoption.model;

import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

@Entity
@Table(name = "administrators")
@DiscriminatorValue("admin")
public class Administrator extends User {

    @PrePersist
    public void applyDefaults() {
        setRole("admin");
        setApproved(true);
    }
}
