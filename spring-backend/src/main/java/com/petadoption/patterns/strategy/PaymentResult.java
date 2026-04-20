package com.petadoption.patterns.strategy;

public class PaymentResult {
    private boolean success;
    private String transactionId;
    private String message;
    private String receiptNumber;

    public PaymentResult() {
    }

    public PaymentResult(boolean success, String transactionId, String message, String receiptNumber) {
        this.success = success;
        this.transactionId = transactionId;
        this.message = message;
        this.receiptNumber = receiptNumber;
    }

    public boolean isSuccess() {
        return success;
    }

    public void setSuccess(boolean success) {
        this.success = success;
    }

    public String getTransactionId() {
        return transactionId;
    }

    public void setTransactionId(String transactionId) {
        this.transactionId = transactionId;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getReceiptNumber() {
        return receiptNumber;
    }

    public void setReceiptNumber(String receiptNumber) {
        this.receiptNumber = receiptNumber;
    }
}
