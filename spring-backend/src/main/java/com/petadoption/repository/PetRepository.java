package com.petadoption.repository;

import com.petadoption.model.Pet;
import com.petadoption.model.PetStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PetRepository extends JpaRepository<Pet, Long> {
    List<Pet> findByStatus(PetStatus status);

    List<Pet> findBySpeciesAndStatus(String species, PetStatus status);

    List<Pet> findByStatusIn(List<PetStatus> statuses);

    List<Pet> findByNameContainingIgnoreCaseOrBreedContainingIgnoreCase(String name, String breed);

    long countByStatus(PetStatus status);
}
