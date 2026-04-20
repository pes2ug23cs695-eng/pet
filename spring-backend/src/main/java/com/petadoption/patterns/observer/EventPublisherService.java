package com.petadoption.patterns.observer;

import com.petadoption.service.NotificationService;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class EventPublisherService {
    private final List<ApplicationObserver> observers = new ArrayList<>();
    private final NotificationService notificationService;

    public EventPublisherService(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @PostConstruct
    public void init() {
        subscribe(notificationService);
    }

    public void subscribe(ApplicationObserver observer) {
        observers.add(observer);
    }

    public void publish(AppEvent event) {
        for (ApplicationObserver observer : observers) {
            observer.onEvent(event);
        }
    }
}
