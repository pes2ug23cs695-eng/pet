package com.petadoption.controller;

import com.petadoption.dto.ApiResponse;
import com.petadoption.model.Notification;
import com.petadoption.service.NotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> myNotifications(@RequestParam Long userId,
                                                                                   @RequestParam(defaultValue = "false") boolean unreadOnly) {
        List<Map<String, Object>> data = notificationService.getMyNotifications(userId, unreadOnly)
                .stream().map(this::toMap).toList();
        return ResponseEntity.ok(ApiResponse.ok(data));
    }

    @PatchMapping("/{id}/read")
    public ResponseEntity<ApiResponse<Map<String, Object>>> markRead(@PathVariable Long id) {
        Notification n = notificationService.markAsRead(id);
        return ResponseEntity.ok(ApiResponse.ok("Notification updated", toMap(n)));
    }

    @PatchMapping("/read-all")
    public ResponseEntity<ApiResponse<Void>> markAllRead(@RequestParam Long userId) {
        notificationService.markAllAsRead(userId);
        return ResponseEntity.ok(ApiResponse.ok("All notifications marked as read", null));
    }

    @GetMapping("/unread-count")
    public ResponseEntity<ApiResponse<Long>> unreadCount(@RequestParam Long userId) {
        return ResponseEntity.ok(ApiResponse.ok(notificationService.getUnreadCount(userId)));
    }

    private Map<String, Object> toMap(Notification notification) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", notification.getId());
        map.put("recipientId", notification.getRecipient() != null ? notification.getRecipient().getId() : null);
        map.put("message", notification.getMessage());
        map.put("type", notification.getType());
        map.put("isRead", notification.getIsRead());
        map.put("createdAt", notification.getCreatedAt());
        return map;
    }
}
