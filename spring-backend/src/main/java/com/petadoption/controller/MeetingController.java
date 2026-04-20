package com.petadoption.controller;

import com.petadoption.dto.ApiResponse;
import com.petadoption.model.Meeting;
import com.petadoption.service.MeetingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/meetings")
public class MeetingController {

    private final MeetingService meetingService;

    public MeetingController(MeetingService meetingService) {
        this.meetingService = meetingService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Map<String, Object>>> create(@RequestBody Map<String, String> payload) {
        Long adopterId = Long.valueOf(payload.get("adopterId"));
        Long petId = Long.valueOf(payload.get("petId"));
        LocalDateTime proposedDate = LocalDateTime.parse(payload.get("proposedDate"));
        String notes = payload.get("notes");

        Meeting meeting = meetingService.create(adopterId, petId, proposedDate, notes);
        return ResponseEntity.ok(ApiResponse.ok("Meeting scheduled", toMap(meeting)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> all() {
        List<Map<String, Object>> data = meetingService.getAll().stream().map(this::toMap).toList();
        return ResponseEntity.ok(ApiResponse.ok(data));
    }

    @GetMapping("/adopter/{adopterId}")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> byAdopter(@PathVariable Long adopterId) {
        List<Map<String, Object>> data = meetingService.getByAdopter(adopterId).stream().map(this::toMap).toList();
        return ResponseEntity.ok(ApiResponse.ok(data));
    }

    @PatchMapping("/staff/meetings/{id}/status")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateStatus(@PathVariable Long id,
                                                                          @RequestParam String status) {
        Meeting meeting = meetingService.updateStatus(id, status);
        return ResponseEntity.ok(ApiResponse.ok("Meeting status updated", toMap(meeting)));
    }

    private Map<String, Object> toMap(Meeting meeting) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", meeting.getId());
        map.put("adopterId", meeting.getAdopter() != null ? meeting.getAdopter().getId() : null);
        map.put("petId", meeting.getPet() != null ? meeting.getPet().getId() : null);
        map.put("proposedDate", meeting.getProposedDate());
        map.put("status", meeting.getStatus());
        map.put("notes", meeting.getNotes());
        return map;
    }
}
