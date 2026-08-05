package com.library.dto;

public class AdminDecisionRequest {
    private String adminNote;

    public AdminDecisionRequest() {}
    public AdminDecisionRequest(String adminNote) {
        this.adminNote = adminNote;
    }

    public String getAdminNote() { return adminNote; }
    public void setAdminNote(String adminNote) { this.adminNote = adminNote; }
}
