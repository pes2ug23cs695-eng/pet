package com.petadoption.service;

import com.petadoption.exception.BadRequestException;
import com.petadoption.exception.ResourceNotFoundException;
import com.petadoption.model.AdoptionApplication;
import com.petadoption.model.ApplicationStatus;
import com.petadoption.model.Pet;
import com.petadoption.model.PetStatus;
import com.petadoption.model.User;
import com.petadoption.patterns.observer.AppEvent;
import com.petadoption.patterns.observer.EventPublisherService;
import com.petadoption.repository.AdoptionApplicationRepository;
import com.petadoption.repository.PetRepository;
import com.petadoption.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;

// DESIGN PRINCIPLE: Single Responsibility Principle (SRP)
// This service is responsible ONLY for adoption lifecycle operations.
@Service
public class AdoptionServiceImpl implements AdoptionService {
    private static final Logger log = LoggerFactory.getLogger(AdoptionServiceImpl.class);

    private final AdoptionApplicationRepository adoptionApplicationRepository;
    private final PetRepository petRepository;
    private final UserRepository userRepository;
    private final EventPublisherService eventPublisherService;

    public AdoptionServiceImpl(AdoptionApplicationRepository adoptionApplicationRepository,
                               PetRepository petRepository,
                               UserRepository userRepository,
                               EventPublisherService eventPublisherService) {
        this.adoptionApplicationRepository = adoptionApplicationRepository;
        this.petRepository = petRepository;
        this.userRepository = userRepository;
        this.eventPublisherService = eventPublisherService;
    }

    @Override
    @Transactional
    public AdoptionApplication submit(Long petId, Long userId, String notes) {
        Pet pet = petRepository.findById(petId)
                .orElseThrow(() -> new ResourceNotFoundException("Pet not found"));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (pet.getStatus() != PetStatus.AVAILABLE) {
            throw new BadRequestException("Pet is not available for adoption");
        }

        AdoptionApplication application = new AdoptionApplication();
        application.setApplicant(user);
        application.setPet(pet);
        application.setStatus(ApplicationStatus.SUBMITTED);
        application.setSubmittedDate(LocalDate.now());
        application.setNotes(notes);
        AdoptionApplication saved = adoptionApplicationRepository.save(application);

        pet.setStatus(PetStatus.PENDING);
        petRepository.save(pet);

        eventPublisherService.publish(new AppEvent(
                "ADOPTION_SUBMITTED",
                null,
                null,
                "New adoption application submitted for pet " + pet.getName(),
                new HashMap<>()
        ));

        log.info("Adoption application {} submitted", saved.getId());
        return saved;
    }

    @Override
    public List<AdoptionApplication> getByUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return adoptionApplicationRepository.findByApplicant(user);
    }

    @Override
    public AdoptionApplication getById(Long id) {
        return adoptionApplicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));
    }

    @Override
    public List<AdoptionApplication> getAll() {
        return adoptionApplicationRepository.findAll();
    }

    @Override
    public List<AdoptionApplication> getPending() {
        return adoptionApplicationRepository.findByStatus(ApplicationStatus.SUBMITTED);
    }

    @Override
    @Transactional
    public AdoptionApplication updateStatus(Long appId, String newStatus, String reason) {
        AdoptionApplication application = getById(appId);
        ApplicationStatus status = ApplicationStatus.valueOf(newStatus);

        application.setStatus(status);
        application.setRejectionReason(reason);
        AdoptionApplication saved = adoptionApplicationRepository.save(application);

        Pet pet = application.getPet();
        if (status == ApplicationStatus.FINALIZED) {
            pet.setStatus(PetStatus.ADOPTED);
        } else if (status == ApplicationStatus.REJECTED) {
            pet.setStatus(PetStatus.AVAILABLE);
        }
        petRepository.save(pet);

        String eventType = switch (status) {
            case APPROVED -> "ADOPTION_APPROVED";
            case REJECTED -> "ADOPTION_REJECTED";
            case FINALIZED -> "ADOPTION_FINALIZED";
            default -> "ADOPTION_UPDATED";
        };

        eventPublisherService.publish(new AppEvent(
                eventType,
                application.getApplicant().getId(),
                application.getApplicant().getEmail(),
                "Your adoption application status is now " + status,
                new HashMap<>()
        ));

        log.info("Adoption application {} moved to {}", appId, status);
        return saved;
    }

    @Override
    @Transactional
    public AdoptionApplication withdraw(Long appId) {
        AdoptionApplication application = getById(appId);
        application.setStatus(ApplicationStatus.WITHDRAWN);
        Pet pet = application.getPet();
        pet.setStatus(PetStatus.AVAILABLE);
        petRepository.save(pet);
        return adoptionApplicationRepository.save(application);
    }
}
