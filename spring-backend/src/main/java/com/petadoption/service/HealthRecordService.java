package com.petadoption.service;

import com.petadoption.exception.BadRequestException;
import com.petadoption.exception.ResourceNotFoundException;
import com.petadoption.model.HealthRecord;
import com.petadoption.model.Pet;
import com.petadoption.model.PetStatus;
import com.petadoption.model.User;
import com.petadoption.model.Veterinarian;
import com.petadoption.repository.HealthRecordRepository;
import com.petadoption.repository.PetRepository;
import com.petadoption.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Service
public class HealthRecordService {
    private static final Logger log = LoggerFactory.getLogger(HealthRecordService.class);

    private final HealthRecordRepository healthRecordRepository;
    private final PetRepository petRepository;
    private final UserRepository userRepository;

    public HealthRecordService(HealthRecordRepository healthRecordRepository,
                               PetRepository petRepository,
                               UserRepository userRepository) {
        this.healthRecordRepository = healthRecordRepository;
        this.petRepository = petRepository;
        this.userRepository = userRepository;
    }

    public List<HealthRecord> getByPet(Long petId) {
        Pet pet = petRepository.findById(petId)
                .orElseThrow(() -> new ResourceNotFoundException("Pet not found"));
        return healthRecordRepository.findByPet(pet);
    }

    @Transactional
    public HealthRecord addRecord(Long petId, Long vetId, Map<String, String> payload) {
        Pet pet = petRepository.findById(petId)
                .orElseThrow(() -> new ResourceNotFoundException("Pet not found"));

        Veterinarian vet = null;
        if (vetId != null) {
            User user = userRepository.findById(vetId)
                    .orElseThrow(() -> new ResourceNotFoundException("Vet not found"));
            if (!(user instanceof Veterinarian veterinarian)) {
                throw new BadRequestException("User is not a veterinarian");
            }
            vet = veterinarian;
        }

        HealthRecord record = new HealthRecord();
        record.setPet(pet);
        record.setVet(vet);
        record.setVaccinations(payload.get("vaccinations"));
        record.setTreatments(payload.get("treatments"));
        record.setNotes(payload.get("notes"));
        record.setLastCheckupDate(LocalDate.now());

        if (record.getTreatments() != null && !record.getTreatments().isBlank()) {
            pet.setStatus(PetStatus.UNDER_TREATMENT);
            petRepository.save(pet);
        }

        HealthRecord saved = healthRecordRepository.save(record);
        log.info("Health record {} created for pet {}", saved.getId(), petId);
        return saved;
    }

    @Transactional
    public HealthRecord updateRecord(Long recordId, Map<String, String> payload) {
        HealthRecord record = healthRecordRepository.findById(recordId)
                .orElseThrow(() -> new ResourceNotFoundException("Health record not found"));

        if (payload.containsKey("vaccinations")) {
            record.setVaccinations(payload.get("vaccinations"));
        }
        if (payload.containsKey("treatments")) {
            record.setTreatments(payload.get("treatments"));
        }
        if (payload.containsKey("notes")) {
            record.setNotes(payload.get("notes"));
        }
        record.setLastCheckupDate(LocalDate.now());

        return healthRecordRepository.save(record);
    }

    @Transactional
    public HealthRecord addVaccination(Long recordId, String vaccination) {
        HealthRecord record = healthRecordRepository.findById(recordId)
                .orElseThrow(() -> new ResourceNotFoundException("Health record not found"));
        record.setVaccinations(appendValue(record.getVaccinations(), vaccination));
        record.setLastCheckupDate(LocalDate.now());
        return healthRecordRepository.save(record);
    }

    @Transactional
    public HealthRecord addTreatment(Long recordId, String treatment) {
        HealthRecord record = healthRecordRepository.findById(recordId)
                .orElseThrow(() -> new ResourceNotFoundException("Health record not found"));
        record.setTreatments(appendValue(record.getTreatments(), treatment));
        record.setLastCheckupDate(LocalDate.now());

        Pet pet = record.getPet();
        if (pet != null) {
            pet.setStatus(PetStatus.UNDER_TREATMENT);
            petRepository.save(pet);
        }

        return healthRecordRepository.save(record);
    }

    private String appendValue(String current, String next) {
        if (next == null || next.isBlank()) {
            return current;
        }
        if (current == null || current.isBlank()) {
            return next;
        }
        return current + ", " + next;
    }
}
