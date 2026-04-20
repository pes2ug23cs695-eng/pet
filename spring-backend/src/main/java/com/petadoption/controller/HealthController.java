package com.petadoption.controller;

import com.petadoption.dto.ApiResponse;
import com.petadoption.model.HealthRecord;
import com.petadoption.service.HealthRecordService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/health")
public class HealthController {

    private final HealthRecordService healthRecordService;

    public HealthController(HealthRecordService healthRecordService) {
        this.healthRecordService = healthRecordService;
    }

    @GetMapping("/pet/{petId}")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> byPet(@PathVariable Long petId) {
        List<Map<String, Object>> data = healthRecordService.getByPet(petId).stream().map(this::toMap).toList();
        return ResponseEntity.ok(ApiResponse.ok(data));
    }

    @PostMapping("/pet/{petId}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> add(@PathVariable Long petId,
                                                                 @RequestParam(required = false) Long vetId,
                                                                 @RequestBody Map<String, String> payload) {
        HealthRecord saved = healthRecordService.addRecord(petId, vetId, payload);
        return ResponseEntity.ok(ApiResponse.ok("Health record created", toMap(saved)));
    }

    @PutMapping("/{recordId}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> update(@PathVariable Long recordId,
                                                                    @RequestBody Map<String, String> payload) {
        HealthRecord saved = healthRecordService.updateRecord(recordId, payload);
        return ResponseEntity.ok(ApiResponse.ok("Health record updated", toMap(saved)));
    }

    @PatchMapping("/{recordId}/vaccination")
    public ResponseEntity<ApiResponse<Map<String, Object>>> addVaccination(@PathVariable Long recordId,
                                                                            @RequestParam String value) {
        HealthRecord saved = healthRecordService.addVaccination(recordId, value);
        return ResponseEntity.ok(ApiResponse.ok("Vaccination added", toMap(saved)));
    }

    @PatchMapping("/{recordId}/treatment")
    public ResponseEntity<ApiResponse<Map<String, Object>>> addTreatment(@PathVariable Long recordId,
                                                                          @RequestParam String value) {
        HealthRecord saved = healthRecordService.addTreatment(recordId, value);
        return ResponseEntity.ok(ApiResponse.ok("Treatment added", toMap(saved)));
    }

    private Map<String, Object> toMap(HealthRecord record) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", record.getId());
        map.put("petId", record.getPet() != null ? record.getPet().getId() : null);
        map.put("vetId", record.getVet() != null ? record.getVet().getId() : null);
        map.put("vaccinations", record.getVaccinations());
        map.put("treatments", record.getTreatments());
        map.put("lastCheckupDate", record.getLastCheckupDate());
        map.put("notes", record.getNotes());
        map.put("createdAt", record.getCreatedAt());
        return map;
    }
}
