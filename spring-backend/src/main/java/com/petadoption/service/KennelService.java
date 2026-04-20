package com.petadoption.service;

import com.petadoption.exception.BadRequestException;
import com.petadoption.exception.ResourceNotFoundException;
import com.petadoption.model.Kennel;
import com.petadoption.model.Pet;
import com.petadoption.repository.KennelRepository;
import com.petadoption.repository.PetRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class KennelService {
    private static final Logger log = LoggerFactory.getLogger(KennelService.class);

    private final KennelRepository kennelRepository;
    private final PetRepository petRepository;

    public KennelService(KennelRepository kennelRepository, PetRepository petRepository) {
        this.kennelRepository = kennelRepository;
        this.petRepository = petRepository;
    }

    public List<Kennel> getAll() {
        return kennelRepository.findAll();
    }

    @Transactional
    public Kennel create(Kennel kennel) {
        if (kennel.getIsOccupied() == null) {
            kennel.setIsOccupied(false);
        }
        return kennelRepository.save(kennel);
    }

    @Transactional
    public Kennel assignPet(Long kennelId, Long petId) {
        Kennel kennel = kennelRepository.findById(kennelId)
                .orElseThrow(() -> new ResourceNotFoundException("Kennel not found"));

        if (Boolean.TRUE.equals(kennel.getIsOccupied())) {
            throw new BadRequestException("Kennel is already occupied");
        }

        Pet pet = petRepository.findById(petId)
                .orElseThrow(() -> new ResourceNotFoundException("Pet not found"));

        kennel.setCurrentPet(pet);
        kennel.setIsOccupied(true);
        pet.setKennel(kennel);
        petRepository.save(pet);
        Kennel saved = kennelRepository.save(kennel);
        log.info("Pet {} assigned to kennel {}", petId, kennelId);
        return saved;
    }

    @Transactional
    public Kennel releasePet(Long kennelId) {
        Kennel kennel = kennelRepository.findById(kennelId)
                .orElseThrow(() -> new ResourceNotFoundException("Kennel not found"));

        Pet currentPet = kennel.getCurrentPet();
        if (currentPet != null) {
            currentPet.setKennel(null);
            petRepository.save(currentPet);
        }

        kennel.setCurrentPet(null);
        kennel.setIsOccupied(false);
        return kennelRepository.save(kennel);
    }
}
