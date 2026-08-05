package com.library.controller;

import com.library.dto.AdminDecisionRequest;
import com.library.model.BookEditRequest;
import com.library.model.BookRequest;
import com.library.service.BookRequestService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/requests")
public class BookRequestController {

    private final BookRequestService bookRequestService;

    public BookRequestController(BookRequestService bookRequestService) {
        this.bookRequestService = bookRequestService;
    }

    // User submits new book addition request
    @PostMapping("/book")
    public ResponseEntity<BookRequest> createBookRequest(@Valid @RequestBody BookRequest request) {
        return new ResponseEntity<>(bookRequestService.createBookRequest(request), HttpStatus.CREATED);
    }

    // User submits book edit request
    @PostMapping("/edit")
    public ResponseEntity<BookEditRequest> createBookEditRequest(@Valid @RequestBody BookEditRequest request) {
        return new ResponseEntity<>(bookRequestService.createBookEditRequest(request), HttpStatus.CREATED);
    }

    // User views status of their submitted requests
    @GetMapping("/my-requests")
    public ResponseEntity<List<BookRequest>> getMyBookRequests() {
        return ResponseEntity.ok(bookRequestService.getMyBookRequests());
    }

    @GetMapping("/my-edit-requests")
    public ResponseEntity<List<BookEditRequest>> getMyEditRequests() {
        return ResponseEntity.ok(bookRequestService.getMyBookEditRequests());
    }

    // Admin Inbox: Get pending addition requests
    @GetMapping("/pending-books")
    public ResponseEntity<List<BookRequest>> getPendingBookRequests() {
        return ResponseEntity.ok(bookRequestService.getPendingBookRequests());
    }

    // Admin Inbox: Get pending edit requests
    @GetMapping("/pending-edits")
    public ResponseEntity<List<BookEditRequest>> getPendingEditRequests() {
        return ResponseEntity.ok(bookRequestService.getPendingEditRequests());
    }

    // Admin approves new book request
    @PostMapping("/books/{id}/approve")
    public ResponseEntity<BookRequest> approveBookRequest(@PathVariable Long id, @RequestBody(required = false) AdminDecisionRequest req) {
        String note = req != null ? req.getAdminNote() : null;
        return ResponseEntity.ok(bookRequestService.approveBookRequest(id, note));
    }

    // Admin rejects new book request
    @PostMapping("/books/{id}/reject")
    public ResponseEntity<BookRequest> rejectBookRequest(@PathVariable Long id, @RequestBody(required = false) AdminDecisionRequest req) {
        String note = req != null ? req.getAdminNote() : null;
        return ResponseEntity.ok(bookRequestService.rejectBookRequest(id, note));
    }

    // Admin approves edit request
    @PostMapping("/edits/{id}/approve")
    public ResponseEntity<BookEditRequest> approveEditRequest(@PathVariable Long id, @RequestBody(required = false) AdminDecisionRequest req) {
        String note = req != null ? req.getAdminNote() : null;
        return ResponseEntity.ok(bookRequestService.approveEditRequest(id, note));
    }

    // Admin rejects edit request
    @PostMapping("/edits/{id}/reject")
    public ResponseEntity<BookEditRequest> rejectEditRequest(@PathVariable Long id, @RequestBody(required = false) AdminDecisionRequest req) {
        String note = req != null ? req.getAdminNote() : null;
        return ResponseEntity.ok(bookRequestService.rejectEditRequest(id, note));
    }
}
