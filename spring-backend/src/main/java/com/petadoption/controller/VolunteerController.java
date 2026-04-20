package com.petadoption.controller;

import com.petadoption.dto.ApiResponse;
import com.petadoption.model.VolunteerSchedule;
import com.petadoption.service.VolunteerService;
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
@RequestMapping
public class VolunteerController {

    private final VolunteerService volunteerService;

    public VolunteerController(VolunteerService volunteerService) {
        this.volunteerService = volunteerService;
    }

    @GetMapping("/volunteer/shifts/available")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> availableShifts() {
        List<Map<String, Object>> data = volunteerService.getAvailableShifts().stream().map(this::toMap).toList();
        return ResponseEntity.ok(ApiResponse.ok(data));
    }

    @GetMapping("/volunteer/shifts/my/{volunteerId}")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> myShifts(@PathVariable Long volunteerId) {
        List<Map<String, Object>> data = volunteerService.getMyShifts(volunteerId).stream().map(this::toMap).toList();
        return ResponseEntity.ok(ApiResponse.ok(data));
    }

    @PostMapping("/staff/volunteer/shifts")
    public ResponseEntity<ApiResponse<Map<String, Object>>> createShift(@RequestBody Map<String, String> payload) {
        VolunteerSchedule schedule = new VolunteerSchedule();
        if (payload.get("date") != null) {
            schedule.setDate(LocalDate.parse(payload.get("date")));
        }
        schedule.setShift(payload.get("shift"));
        schedule.setAssignedTask(payload.get("assignedTask"));
        schedule.setStatus(payload.getOrDefault("status", "SCHEDULED"));
        schedule.setHoursLogged(0);

        VolunteerSchedule saved = volunteerService.createShift(schedule);
        return ResponseEntity.ok(ApiResponse.ok("Shift created", toMap(saved)));
    }

    @PatchMapping("/volunteer/shifts/{shiftId}/select")
    public ResponseEntity<ApiResponse<Map<String, Object>>> selectShift(@PathVariable Long shiftId,
                                                                         @RequestParam Long volunteerId) {
        VolunteerSchedule saved = volunteerService.selectShift(shiftId, volunteerId);
        return ResponseEntity.ok(ApiResponse.ok("Shift selected", toMap(saved)));
    }

    @PatchMapping("/volunteer/shifts/{shiftId}/hours")
    public ResponseEntity<ApiResponse<Map<String, Object>>> logHours(@PathVariable Long shiftId,
                                                                      @RequestParam Integer hours) {
        VolunteerSchedule saved = volunteerService.logHours(shiftId, hours);
        return ResponseEntity.ok(ApiResponse.ok("Hours updated", toMap(saved)));
    }

    @GetMapping("/volunteer/tasks/{volunteerId}")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> myTasks(@PathVariable Long volunteerId) {
        List<Map<String, Object>> data = volunteerService.getMyTasks(volunteerId).stream().map(this::toMap).toList();
        return ResponseEntity.ok(ApiResponse.ok(data));
    }

    private Map<String, Object> toMap(VolunteerSchedule schedule) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", schedule.getId());
        map.put("volunteerId", schedule.getVolunteer() != null ? schedule.getVolunteer().getId() : null);
        map.put("date", schedule.getDate());
        map.put("shift", schedule.getShift());
        map.put("assignedTask", schedule.getAssignedTask());
        map.put("hoursLogged", schedule.getHoursLogged());
        map.put("status", schedule.getStatus());
        return map;
    }
}
