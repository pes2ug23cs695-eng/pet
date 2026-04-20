package com.petadoption.repository;

import com.petadoption.model.Kennel;
import org.springframework.data.jpa.repository.JpaRepository;

public interface KennelRepository extends JpaRepository<Kennel, Long> {
}
