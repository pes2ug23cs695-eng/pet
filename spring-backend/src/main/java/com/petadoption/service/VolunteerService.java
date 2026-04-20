package com.petadoption.service;

import com.petadoption.exception.BadRequestException;
import com.petadoption.exception.ResourceNotFoundException;
import com.petadoption.model.User;
import com.petadoption.model.Volunteer;
import com.petadoption.model.VolunteerSchedule;
import com.petadoption.repository.UserRepository;
import com.petadoption.repository.VolunteerScheduleRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class VolunteerService {
    private static final Logger log = LoggerFactory.getLogger(VolunteerService.class);

    private final VolunteerScheduleRepository volunteerScheduleRepository;
    private final UserRepository userRepository;

    public VolunteerService(VolunteerScheduleRepository volunteerScheduleRepository, UserRepository userRepository) {
        this.volunteerScheduleRepository = volunteerScheduleRepository;
        this.userRepository = userRepository;
    }

    public List<VolunteerSchedule> getAvailableShifts() {
        return volunteerScheduleRepository.findByStatus("SCHEDULED");
    }

    public List<VolunteerSchedule> getMyShifts(Long volunteerId) {
        Volunteer volunteer = getVolunteer(volunteerId);
        return volunteerScheduleRepository.findByVolunteer(volunteer);
    }

    @Transactional
    public VolunteerSchedule createShift(VolunteerSchedule schedule) {
        if (schedule.getStatus() == null) {
            schedule.setStatus("SCHEDULED");
        }
        return volunteerScheduleRepository.save(schedule);
    }

    @Transactional
    public VolunteerSchedule selectShift(Long shiftId, Long volunteerId) {
        VolunteerSchedule schedule = volunteerScheduleRepository.findById(shiftId)
                .orElseThrow(() -> new ResourceNotFoundException("Shift not found"));

        Volunteer volunteer = getVolunteer(volunteerId);
        schedule.setVolunteer(volunteer);
        schedule.setStatus("ASSIGNED");
        VolunteerSchedule saved = volunteerScheduleRepository.save(schedule);
        log.info("Volunteer {} assigned to shift {}", volunteerId, shiftId);
        return saved;
    }

    @Transactional
    public VolunteerSchedule logHours(Long shiftId, Integer hours) {
        VolunteerSchedule schedule = volunteerScheduleRepository.findById(shiftId)
                .orElseThrow(() -> new ResourceNotFoundException("Shift not found"));

        if (hours == null || hours < 0) {
            throw new BadRequestException("Hours must be non-negative");
        }

        schedule.setHoursLogged(hours);
        if (hours > 0) {
            schedule.setStatus("COMPLETED");
        }
        return volunteerScheduleRepository.save(schedule);
    }

    public List<VolunteerSchedule> getMyTasks(Long volunteerId) {
        Volunteer volunteer = getVolunteer(volunteerId);
        return volunteerScheduleRepository.findByVolunteer(volunteer).stream()
                .filter(v -> v.getAssignedTask() != null && !v.getAssignedTask().isBlank())
                .toList();
    }

    private Volunteer getVolunteer(Long volunteerId) {
        User user = userRepository.findById(volunteerId)
                .orElseThrow(() -> new ResourceNotFoundException("Volunteer not found"));
        if (!(user instanceof Volunteer volunteer)) {
            throw new BadRequestException("User is not a volunteer");
        }
        return volunteer;
    }
}
