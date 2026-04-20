package com.petadoption.repository;

import com.petadoption.model.Notification;
import com.petadoption.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByRecipientOrderByCreatedAtDesc(User user);

    List<Notification> findByRecipientAndIsRead(User user, Boolean isRead);

    Long countByRecipientAndIsRead(User user, Boolean isRead);
}
