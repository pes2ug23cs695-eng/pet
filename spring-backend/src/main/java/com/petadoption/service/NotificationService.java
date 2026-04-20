package com.petadoption.service;

import com.petadoption.exception.ResourceNotFoundException;
import com.petadoption.model.Notification;
import com.petadoption.model.User;
import com.petadoption.patterns.observer.AppEvent;
import com.petadoption.patterns.observer.ApplicationObserver;
import com.petadoption.repository.NotificationRepository;
import com.petadoption.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

// DESIGN PRINCIPLE: Single Responsibility Principle (SRP)
// This service is responsible ONLY for notification delivery and read-state operations.
@Service
public class NotificationService implements ApplicationObserver {
    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationService(NotificationRepository notificationRepository, UserRepository userRepository) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    @Override
    @Transactional
    public void onEvent(AppEvent event) {
        if (event.getRecipientId() != null) {
            User recipient = userRepository.findById(event.getRecipientId()).orElse(null);
            if (recipient != null) {
                saveNotification(recipient, event.getMessage(), event.getType());
            }
            return;
        }

        if ("ADOPTION_SUBMITTED".equals(event.getType())) {
            List<User> recipients = new ArrayList<>();
            recipients.addAll(userRepository.findByRole("admin"));
            recipients.addAll(userRepository.findByRole("staff"));
            for (User recipient : recipients) {
                saveNotification(recipient, event.getMessage(), event.getType());
            }
            return;
        }

        if ("DONATION_SUCCESS".equals(event.getType())) {
            List<User> admins = userRepository.findByRole("admin");
            for (User admin : admins) {
                saveNotification(admin, event.getMessage(), event.getType());
            }
        }
    }

    public List<Notification> getMyNotifications(Long userId, boolean unreadOnly) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (unreadOnly) {
            return notificationRepository.findByRecipientAndIsRead(user, false);
        }
        return notificationRepository.findByRecipientOrderByCreatedAtDesc(user);
    }

    @Transactional
    public Notification markAsRead(Long id) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));
        notification.setIsRead(true);
        return notificationRepository.save(notification);
    }

    @Transactional
    public void markAllAsRead(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        List<Notification> notifications = notificationRepository.findByRecipientAndIsRead(user, false);
        for (Notification notification : notifications) {
            notification.setIsRead(true);
        }
        notificationRepository.saveAll(notifications);
    }

    public Long getUnreadCount(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return notificationRepository.countByRecipientAndIsRead(user, false);
    }

    private void saveNotification(User recipient, String message, String type) {
        Notification notification = new Notification();
        notification.setRecipient(recipient);
        notification.setMessage(message);
        notification.setType(type);
        notification.setIsRead(false);
        notificationRepository.save(notification);

        log.info("NOTIFICATION -> {} : {}", recipient.getEmail(), message);
    }
}
