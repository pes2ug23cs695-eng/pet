package com.petadoption.controller;

import com.petadoption.dto.AdoptionApplicationDTO;
import com.petadoption.dto.ApiResponse;
import com.petadoption.model.AdoptionApplication;
import com.petadoption.service.AdoptionService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping
public class AdoptionController {

    private final AdoptionService adoptionService;

    public AdoptionController(AdoptionService adoptionService) {
        this.adoptionService = adoptionService;
    }

    @PostMapping("/adoptions")
    public ResponseEntity<ApiResponse<AdoptionApplicationDTO>> submit(@RequestBody Map<String, String> payload) {
        Long petId = Long.valueOf(payload.get("petId"));
        Long userId = Long.valueOf(payload.get("userId"));
        String notes = payload.get("notes");
        AdoptionApplication app = adoptionService.submit(petId, userId, notes);
        return ResponseEntity.ok(ApiResponse.ok("Application submitted", toDTO(app)));
    }

    @GetMapping("/adoptions/my/{userId}")
    public ResponseEntity<ApiResponse<List<AdoptionApplicationDTO>>> myApplications(@PathVariable Long userId) {
        List<AdoptionApplicationDTO> data = adoptionService.getByUser(userId).stream().map(this::toDTO).toList();
        return ResponseEntity.ok(ApiResponse.ok(data));
    }

    @GetMapping("/adoptions/{id}")
    public ResponseEntity<ApiResponse<AdoptionApplicationDTO>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(toDTO(adoptionService.getById(id))));
    }

    @GetMapping("/staff/adoptions/all")
    public ResponseEntity<ApiResponse<List<AdoptionApplicationDTO>>> getAll() {
        List<AdoptionApplicationDTO> data = adoptionService.getAll().stream().map(this::toDTO).toList();
        return ResponseEntity.ok(ApiResponse.ok(data));
    }

    @GetMapping("/staff/adoptions/pending")
    public ResponseEntity<ApiResponse<List<AdoptionApplicationDTO>>> getPending() {
        List<AdoptionApplicationDTO> data = adoptionService.getPending().stream().map(this::toDTO).toList();
        return ResponseEntity.ok(ApiResponse.ok(data));
    }

    @PatchMapping("/staff/adoptions/{id}/status")
    public ResponseEntity<ApiResponse<AdoptionApplicationDTO>> updateStatus(@PathVariable Long id,
                                                                             @RequestParam String status,
                                                                             @RequestParam(required = false) String reason) {
        AdoptionApplication app = adoptionService.updateStatus(id, status, reason);
        return ResponseEntity.ok(ApiResponse.ok("Status updated", toDTO(app)));
    }

    @PatchMapping("/adoptions/{id}/withdraw")
    public ResponseEntity<ApiResponse<AdoptionApplicationDTO>> withdraw(@PathVariable Long id) {
        AdoptionApplication app = adoptionService.withdraw(id);
        return ResponseEntity.ok(ApiResponse.ok("Application withdrawn", toDTO(app)));
    }

    private AdoptionApplicationDTO toDTO(AdoptionApplication app) {
        AdoptionApplicationDTO dto = new AdoptionApplicationDTO();
        dto.setId(app.getId());
        dto.setApplicantId(app.getApplicant() != null ? app.getApplicant().getId() : null);
        dto.setPetId(app.getPet() != null ? app.getPet().getId() : null);
        dto.setStatus(app.getStatus() != null ? app.getStatus().name() : null);
        dto.setSubmittedDate(app.getSubmittedDate());
        dto.setNotes(app.getNotes());
        dto.setRejectionReason(app.getRejectionReason());
        return dto;
    }
}
