package com.petadoption.controller;

import com.petadoption.dto.ApiResponse;
import com.petadoption.model.FosterPlacement;
import com.petadoption.service.FosterService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/staff/foster")
public class FosterController {

    private final FosterService fosterService;

    public FosterController(FosterService fosterService) {
        this.fosterService = fosterService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> all() {
        List<Map<String, Object>> data = fosterService.getAll().stream().map(this::toMap).toList();
        return ResponseEntity.ok(ApiResponse.ok(data));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Map<String, Object>>> create(@RequestBody Map<String, String> payload) {
        FosterPlacement placement = new FosterPlacement();
        placement.setFosterParentName(payload.get("fosterParentName"));
        placement.setFosterParentContact(payload.get("fosterParentContact"));
        placement.setFosterParentAddress(payload.get("fosterParentAddress"));
        placement.setWelfareNotes(payload.get("welfareNotes"));
        if (payload.get("startDate") != null) {
            placement.setStartDate(LocalDate.parse(payload.get("startDate")));
        }

        Long petId = Long.valueOf(payload.get("petId"));
        FosterPlacement saved = fosterService.create(placement, petId);
        return ResponseEntity.ok(ApiResponse.ok("Foster placement created", toMap(saved)));
    }

    @PatchMapping("/{id}/end")
    public ResponseEntity<ApiResponse<Map<String, Object>>> end(@PathVariable Long id,
                                                                 @RequestParam(required = false) String notes) {
        FosterPlacement saved = fosterService.end(id, notes);
        return ResponseEntity.ok(ApiResponse.ok("Foster placement ended", toMap(saved)));
    }

    private Map<String, Object> toMap(FosterPlacement placement) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", placement.getId());
        map.put("petId", placement.getPet() != null ? placement.getPet().getId() : null);
        map.put("fosterParentName", placement.getFosterParentName());
        map.put("fosterParentContact", placement.getFosterParentContact());
        map.put("fosterParentAddress", placement.getFosterParentAddress());
        map.put("startDate", placement.getStartDate());
        map.put("endDate", placement.getEndDate());
        map.put("welfareNotes", placement.getWelfareNotes());
        map.put("isActive", placement.getIsActive());
        return map;
    }
}
