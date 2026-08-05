package com.library.controller;

import com.library.dto.BorrowRequest;
import com.library.model.Loan;
import com.library.service.LoanService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/loans")
public class LoanController {

    private final LoanService loanService;

    public LoanController(LoanService loanService) {
        this.loanService = loanService;
    }

    @GetMapping
    public ResponseEntity<List<Loan>> getAllLoans() {
        return ResponseEntity.ok(loanService.getAllLoans());
    }

    @GetMapping("/my-loans")
    public ResponseEntity<List<Loan>> getMyLoans() {
        return ResponseEntity.ok(loanService.getMyLoans());
    }

    @PostMapping("/borrow-self")
    public ResponseEntity<Loan> borrowBookForSelf(@RequestParam Long bookId) {
        return new ResponseEntity<>(loanService.borrowBookForSelf(bookId), HttpStatus.CREATED);
    }

    @PostMapping("/borrow")
    public ResponseEntity<Loan> borrowBook(@Valid @RequestBody BorrowRequest request) {
        return new ResponseEntity<>(loanService.borrowBook(request.getBookId(), request.getMemberId()), HttpStatus.CREATED);
    }

    @PostMapping("/{id}/return")
    public ResponseEntity<Loan> returnBook(@PathVariable Long id) {
        return ResponseEntity.ok(loanService.returnBook(id));
    }

    @GetMapping("/overdue")
    public ResponseEntity<List<Loan>> getOverdueLoans() {
        return ResponseEntity.ok(loanService.getOverdueLoans());
    }

    @GetMapping("/member/{memberId}")
    public ResponseEntity<List<Loan>> getMemberLoans(@PathVariable Long memberId) {
        return ResponseEntity.ok(loanService.getMemberLoans(memberId));
    }
}
