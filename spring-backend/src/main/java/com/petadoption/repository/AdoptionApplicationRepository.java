package com.petadoption.repository;

import com.petadoption.model.AdoptionApplication;
import com.petadoption.model.ApplicationStatus;
import com.petadoption.model.Pet;
import com.petadoption.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface AdoptionApplicationRepository extends JpaRepository<AdoptionApplication, Long> {
    List<AdoptionApplication> findByApplicant(User user);

    List<AdoptionApplication> findByStatus(ApplicationStatus status);

    List<AdoptionApplication> findByPet(Pet pet);

    Long countByStatus(ApplicationStatus status);

    @Query("SELECT a FROM AdoptionApplication a WHERE a.submittedDate >= :date")
    List<AdoptionApplication> findRecentApplications(@Param("date") LocalDate date);
}
