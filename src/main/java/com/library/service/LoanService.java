package com.library.service;

import com.library.exception.InvalidLoanException;
import com.library.exception.ResourceNotFoundException;
import com.library.model.Book;
import com.library.model.Loan;
import com.library.model.LoanStatus;
import com.library.model.Member;
import com.library.model.User;
import com.library.repository.BookRepository;
import com.library.repository.LoanRepository;
import com.library.repository.MemberRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class LoanService {

    public static final int DEFAULT_LOAN_DAYS = 14;

    private final LoanRepository loanRepository;
    private final BookRepository bookRepository;
    private final MemberRepository memberRepository;
    private final AuthService authService;

    public LoanService(LoanRepository loanRepository, BookRepository bookRepository, MemberRepository memberRepository, AuthService authService) {
        this.loanRepository = loanRepository;
        this.bookRepository = bookRepository;
        this.memberRepository = memberRepository;
        this.authService = authService;
    }

    @Transactional
    public Loan borrowBookForSelf(Long bookId) {
        User currentUser = authService.getCurrentUser();
        Long memberId = currentUser.getMemberId();
        if (memberId == null) {
            // Fallback for admin or if memberId is not linked yet
            Member newMember = memberRepository.save(new Member(currentUser.getUsername(), currentUser.getUsername() + "@library.com"));
            currentUser.setMemberId(newMember.getId());
            memberId = newMember.getId();
        }
        return borrowBook(bookId, memberId);
    }

    @Transactional
    public Loan borrowBook(Long bookId, Long memberId) {
        Book book = bookRepository.findById(bookId)
                .orElseThrow(() -> new ResourceNotFoundException("Book not found with id: " + bookId));

        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with id: " + memberId));

        if (book.getAvailableCopies() <= 0) {
            throw new InvalidLoanException("No copies available for book: " + book.getTitle());
        }

        book.setAvailableCopies(book.getAvailableCopies() - 1);
        bookRepository.save(book);

        LocalDate today = LocalDate.now();
        LocalDate dueDate = today.plusDays(DEFAULT_LOAN_DAYS);

        Loan loan = new Loan(book.getId(), member.getId(), today, dueDate);
        return loanRepository.save(loan);
    }

    @Transactional
    public Loan returnBook(Long loanId) {
        Loan loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new ResourceNotFoundException("Loan record not found with id: " + loanId));

        if (loan.getStatus() == LoanStatus.RETURNED) {
            throw new InvalidLoanException("Loan is already returned.");
        }

        Book book = bookRepository.findById(loan.getBookId())
                .orElseThrow(() -> new ResourceNotFoundException("Associated book not found with id: " + loan.getBookId()));

        book.setAvailableCopies(book.getAvailableCopies() + 1);
        bookRepository.save(book);

        loan.setReturnDate(LocalDate.now());
        loan.setStatus(LoanStatus.RETURNED);
        return loanRepository.save(loan);
    }

    public List<Loan> getMyLoans() {
        User currentUser = authService.getCurrentUser();
        if (currentUser.getMemberId() == null) {
            return List.of();
        }
        return loanRepository.findByMemberId(currentUser.getMemberId());
    }

    public List<Loan> getOverdueLoans() {
        return loanRepository.findByStatusAndDueDateBefore(LoanStatus.BORROWED, LocalDate.now());
    }

    public List<Loan> getAllLoans() {
        return loanRepository.findAll();
    }

    public List<Loan> getMemberLoans(Long memberId) {
        return loanRepository.findByMemberId(memberId);
    }

    @Scheduled(cron = "0 0 1 * * ?")
    @Transactional
    public void markOverdueLoansScheduled() {
        List<Loan> overdueList = getOverdueLoans();
        for (Loan loan : overdueList) {
            loan.setStatus(LoanStatus.OVERDUE);
            loanRepository.save(loan);
        }
    }
}
