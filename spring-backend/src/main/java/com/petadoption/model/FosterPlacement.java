package com.petadoption.model;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.time.LocalDate;

@Entity
@Table(name = "foster_placements")
public class FosterPlacement {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pet_id")
    private Pet pet;

    private String fosterParentName;
    private String fosterParentContact;
    private String fosterParentAddress;
    private LocalDate startDate;
    private LocalDate endDate;
    private String welfareNotes;
    private Boolean isActive = true;

    @PrePersist
    public void prePersist() {
        if (startDate == null) {
            startDate = LocalDate.now();
        }
        if (isActive == null) {
            isActive = true;
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Pet getPet() {
        return pet;
    }

    public void setPet(Pet pet) {
        this.pet = pet;
    }

    public String getFosterParentName() {
        return fosterParentName;
    }

    public void setFosterParentName(String fosterParentName) {
        this.fosterParentName = fosterParentName;
    }

    public String getFosterParentContact() {
        return fosterParentContact;
    }

    public void setFosterParentContact(String fosterParentContact) {
        this.fosterParentContact = fosterParentContact;
    }

    public String getFosterParentAddress() {
        return fosterParentAddress;
    }

    public void setFosterParentAddress(String fosterParentAddress) {
        this.fosterParentAddress = fosterParentAddress;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public void setEndDate(LocalDate endDate) {
        this.endDate = endDate;
    }

    public String getWelfareNotes() {
        return welfareNotes;
    }

    public void setWelfareNotes(String welfareNotes) {
        this.welfareNotes = welfareNotes;
    }

    public Boolean getIsActive() {
        return isActive;
    }

    public void setIsActive(Boolean active) {
        isActive = active;
    }
}
