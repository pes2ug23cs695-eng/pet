package com.petadoption.service;

import com.petadoption.dto.PetDTO;
import com.petadoption.exception.BadRequestException;
import com.petadoption.exception.ResourceNotFoundException;
import com.petadoption.model.Kennel;
import com.petadoption.model.Pet;
import com.petadoption.model.PetStatus;
import com.petadoption.repository.KennelRepository;
import com.petadoption.repository.PetRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

// DESIGN PRINCIPLE: Single Responsibility Principle (SRP)
// This service is responsible ONLY for pet operations.
@Service
public class PetService {
    private static final Logger log = LoggerFactory.getLogger(PetService.class);

    private final PetRepository petRepository;
    private final KennelRepository kennelRepository;

    public PetService(PetRepository petRepository, KennelRepository kennelRepository) {
        this.petRepository = petRepository;
        this.kennelRepository = kennelRepository;
    }

    public List<Pet> getAllAvailable() {
        return petRepository.findByStatusIn(List.of(PetStatus.AVAILABLE, PetStatus.PENDING, PetStatus.UNDER_TREATMENT, PetStatus.FOSTERED));
    }

    public Pet getById(Long id) {
        return petRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Pet not found"));
    }

    public List<Pet> search(String query) {
        return petRepository.findByNameContainingIgnoreCaseOrBreedContainingIgnoreCase(query, query);
    }

    public List<Pet> filter(String species, String status) {
        if (species != null && status != null) {
            return petRepository.findBySpeciesAndStatus(species, PetStatus.valueOf(status));
        }
        if (status != null) {
            return petRepository.findByStatus(PetStatus.valueOf(status));
        }
        return getAllAvailable();
    }

    @Transactional
    public Pet add(PetDTO dto) {
        Pet pet = new Pet();
        applyPet(dto, pet);
        Pet saved = petRepository.save(pet);
        log.info("Pet created with id {}", saved.getId());
        return saved;
    }

    @Transactional
    public Pet update(Long id, PetDTO dto) {
        Pet pet = getById(id);
        applyPet(dto, pet);
        Pet saved = petRepository.save(pet);
        log.info("Pet updated with id {}", saved.getId());
        return saved;
    }

    @Transactional
    public void delete(Long id) {
        Pet pet = getById(id);
        petRepository.delete(pet);
        log.info("Pet deleted with id {}", id);
    }

    private void applyPet(PetDTO dto, Pet pet) {
        pet.setName(dto.getName());
        pet.setSpecies(dto.getSpecies());
        pet.setBreed(dto.getBreed());
        pet.setAge(dto.getAge());
        pet.setGender(dto.getGender());
        pet.setHealthStatus(dto.getHealthStatus());
        pet.setDescription(dto.getDescription());
        pet.setImageUrl(dto.getImageUrl());

        if (dto.getStatus() != null) {
            try {
                pet.setStatus(PetStatus.valueOf(dto.getStatus()));
            } catch (IllegalArgumentException ex) {
                throw new BadRequestException("Invalid pet status");
            }
        }

        if (dto.getKennelId() != null) {
            Kennel kennel = kennelRepository.findById(dto.getKennelId())
                    .orElseThrow(() -> new ResourceNotFoundException("Kennel not found"));
            pet.setKennel(kennel);
        }
    }
}
