package com.petadoption.repository;

import com.petadoption.model.Meeting;
import com.petadoption.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MeetingRepository extends JpaRepository<Meeting, Long> {
    List<Meeting> findByAdopter(User adopter);
}
