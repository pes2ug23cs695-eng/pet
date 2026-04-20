package com.petadoption.repository;

import com.petadoption.model.Volunteer;
import com.petadoption.model.VolunteerSchedule;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface VolunteerScheduleRepository extends JpaRepository<VolunteerSchedule, Long> {
    List<VolunteerSchedule> findByVolunteer(Volunteer volunteer);

    List<VolunteerSchedule> findByStatus(String status);

    Long countByStatus(String status);
}
