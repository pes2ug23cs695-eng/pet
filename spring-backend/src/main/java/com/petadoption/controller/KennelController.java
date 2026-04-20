package com.petadoption.controller;

import com.petadoption.dto.ApiResponse;
import com.petadoption.model.Kennel;
import com.petadoption.service.KennelService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/staff/kennels")
public class KennelController {

    private final KennelService kennelService;

    public KennelController(KennelService kennelService) {
        this.kennelService = kennelService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> all() {
        List<Map<String, Object>> data = kennelService.getAll().stream().map(this::toMap).toList();
        return ResponseEntity.ok(ApiResponse.ok(data));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Map<String, Object>>> create(@RequestBody Kennel kennel) {
        return ResponseEntity.ok(ApiResponse.ok("Kennel created", toMap(kennelService.create(kennel))));
    }

    @PatchMapping("/{kennelId}/assign/{petId}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> assign(@PathVariable Long kennelId,
                                                                    @PathVariable Long petId) {
        return ResponseEntity.ok(ApiResponse.ok("Pet assigned", toMap(kennelService.assignPet(kennelId, petId))));
    }

    @PatchMapping("/{kennelId}/release")
    public ResponseEntity<ApiResponse<Map<String, Object>>> release(@PathVariable Long kennelId) {
        return ResponseEntity.ok(ApiResponse.ok("Pet released", toMap(kennelService.releasePet(kennelId))));
    }

    private Map<String, Object> toMap(Kennel kennel) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", kennel.getId());
        map.put("kennelNumber", kennel.getKennelNumber());
        map.put("capacity", kennel.getCapacity());
        map.put("isOccupied", kennel.getIsOccupied());
        map.put("currentPetId", kennel.getCurrentPet() != null ? kennel.getCurrentPet().getId() : null);
        return map;
    }
}
