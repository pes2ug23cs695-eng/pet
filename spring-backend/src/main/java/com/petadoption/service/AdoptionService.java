package com.petadoption.service;

import com.petadoption.model.AdoptionApplication;

import java.util.List;

public interface AdoptionService {
    AdoptionApplication submit(Long petId, Long userId, String notes);

    List<AdoptionApplication> getByUser(Long userId);

    AdoptionApplication getById(Long id);

    List<AdoptionApplication> getAll();

    List<AdoptionApplication> getPending();

    AdoptionApplication updateStatus(Long appId, String newStatus, String reason);

    AdoptionApplication withdraw(Long appId);
}
