package com.petadoption.service;

import com.petadoption.exception.ResourceNotFoundException;
import com.petadoption.model.Meeting;
import com.petadoption.model.Pet;
import com.petadoption.model.User;
import com.petadoption.repository.MeetingRepository;
import com.petadoption.repository.PetRepository;
import com.petadoption.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class MeetingService {
    private static final Logger log = LoggerFactory.getLogger(MeetingService.class);

    private final MeetingRepository meetingRepository;
    private final UserRepository userRepository;
    private final PetRepository petRepository;

    public MeetingService(MeetingRepository meetingRepository,
                          UserRepository userRepository,
                          PetRepository petRepository) {
        this.meetingRepository = meetingRepository;
        this.userRepository = userRepository;
        this.petRepository = petRepository;
    }

    @Transactional
    public Meeting create(Long adopterId, Long petId, LocalDateTime proposedDate, String notes) {
        User adopter = userRepository.findById(adopterId)
                .orElseThrow(() -> new ResourceNotFoundException("Adopter not found"));
        Pet pet = petRepository.findById(petId)
                .orElseThrow(() -> new ResourceNotFoundException("Pet not found"));

        Meeting meeting = new Meeting();
        meeting.setAdopter(adopter);
        meeting.setPet(pet);
        meeting.setProposedDate(proposedDate);
        meeting.setNotes(notes);
        meeting.setStatus("PENDING");
        Meeting saved = meetingRepository.save(meeting);
        log.info("Meeting {} scheduled", saved.getId());
        return saved;
    }

    public List<Meeting> getAll() {
        return meetingRepository.findAll();
    }

    public List<Meeting> getByAdopter(Long adopterId) {
        User adopter = userRepository.findById(adopterId)
                .orElseThrow(() -> new ResourceNotFoundException("Adopter not found"));
        return meetingRepository.findByAdopter(adopter);
    }

    @Transactional
    public Meeting updateStatus(Long meetingId, String status) {
        Meeting meeting = meetingRepository.findById(meetingId)
                .orElseThrow(() -> new ResourceNotFoundException("Meeting not found"));
        meeting.setStatus(status);
        return meetingRepository.save(meeting);
    }
}
