package com.petadoption.patterns.observer;

import java.util.HashMap;
import java.util.Map;

public class AppEvent {
    private String type;
    private Long recipientId;
    private String recipientEmail;
    private String message;
    private Map<String, Object> metadata = new HashMap<>();

    public AppEvent() {
    }

    public AppEvent(String type, Long recipientId, String recipientEmail, String message, Map<String, Object> metadata) {
        this.type = type;
        this.recipientId = recipientId;
        this.recipientEmail = recipientEmail;
        this.message = message;
        if (metadata != null) {
            this.metadata = metadata;
        }
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public Long getRecipientId() {
        return recipientId;
    }

    public void setRecipientId(Long recipientId) {
        this.recipientId = recipientId;
    }

    public String getRecipientEmail() {
        return recipientEmail;
    }

    public void setRecipientEmail(String recipientEmail) {
        this.recipientEmail = recipientEmail;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public Map<String, Object> getMetadata() {
        return metadata;
    }

    public void setMetadata(Map<String, Object> metadata) {
        this.metadata = metadata;
    }
}
