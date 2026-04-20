package com.petadoption.service;

import com.petadoption.exception.ResourceNotFoundException;
import com.petadoption.model.FosterPlacement;
import com.petadoption.model.Pet;
import com.petadoption.model.PetStatus;
import com.petadoption.repository.FosterPlacementRepository;
import com.petadoption.repository.PetRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class FosterService {
    private static final Logger log = LoggerFactory.getLogger(FosterService.class);

    private final FosterPlacementRepository fosterPlacementRepository;
    private final PetRepository petRepository;

    public FosterService(FosterPlacementRepository fosterPlacementRepository, PetRepository petRepository) {
        this.fosterPlacementRepository = fosterPlacementRepository;
        this.petRepository = petRepository;
    }

    public List<FosterPlacement> getAll() {
        return fosterPlacementRepository.findAll();
    }

    @Transactional
    public FosterPlacement create(FosterPlacement placement, Long petId) {
        Pet pet = petRepository.findById(petId)
                .orElseThrow(() -> new ResourceNotFoundException("Pet not found"));

        placement.setPet(pet);
        placement.setIsActive(true);
        if (placement.getStartDate() == null) {
            placement.setStartDate(LocalDate.now());
        }

        pet.setStatus(PetStatus.FOSTERED);
        petRepository.save(pet);

        FosterPlacement saved = fosterPlacementRepository.save(placement);
        log.info("Foster placement {} created", saved.getId());
        return saved;
    }

    @Transactional
    public FosterPlacement end(Long placementId, String welfareNotes) {
        FosterPlacement placement = fosterPlacementRepository.findById(placementId)
                .orElseThrow(() -> new ResourceNotFoundException("Placement not found"));

        placement.setIsActive(false);
        placement.setEndDate(LocalDate.now());
        if (welfareNotes != null) {
            placement.setWelfareNotes(welfareNotes);
        }

        Pet pet = placement.getPet();
        if (pet != null) {
            pet.setStatus(PetStatus.AVAILABLE);
            petRepository.save(pet);
        }

        return fosterPlacementRepository.save(placement);
    }
}
