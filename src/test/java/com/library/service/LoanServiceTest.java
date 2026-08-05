package com.library.service;

import com.library.exception.InvalidLoanException;
import com.library.exception.ResourceNotFoundException;
import com.library.model.Book;
import com.library.model.Loan;
import com.library.model.LoanStatus;
import com.library.model.Member;
import com.library.repository.BookRepository;
import com.library.repository.LoanRepository;
import com.library.repository.MemberRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class LoanServiceTest {

    @Mock
    private LoanRepository loanRepository;

    @Mock
    private BookRepository bookRepository;

    @Mock
    private MemberRepository memberRepository;

    @InjectMocks
    private LoanService loanService;

    private Book sampleBook;
    private Member sampleMember;
    private Loan sampleLoan;

    @BeforeEach
    void setUp() {
        sampleBook = new Book("Clean Code", "Robert C. Martin", "978-0132350884", 5, 2);
        sampleBook.setId(1L);

        sampleMember = new Member("Alice Smith", "alice@example.com");
        sampleMember.setId(10L);

        sampleLoan = new Loan(1L, 10L, LocalDate.now(), LocalDate.now().plusDays(14));
        sampleLoan.setId(100L);
    }

    @Test
    void borrowBook_Success() {
        when(bookRepository.findById(1L)).thenReturn(Optional.of(sampleBook));
        when(memberRepository.findById(10L)).thenReturn(Optional.of(sampleMember));
        when(loanRepository.save(any(Loan.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Loan loan = loanService.borrowBook(1L, 10L);

        assertNotNull(loan);
        assertEquals(1L, loan.getBookId());
        assertEquals(10L, loan.getMemberId());
        assertEquals(1, sampleBook.getAvailableCopies()); // Decremented from 2 to 1
        assertEquals(LoanStatus.BORROWED, loan.getStatus());
        verify(bookRepository, times(1)).save(sampleBook);
        verify(loanRepository, times(1)).save(any(Loan.class));
    }

    @Test
    void borrowBook_ThrowsException_WhenNoCopiesAvailable() {
        sampleBook.setAvailableCopies(0);
        when(bookRepository.findById(1L)).thenReturn(Optional.of(sampleBook));
        when(memberRepository.findById(10L)).thenReturn(Optional.of(sampleMember));

        assertThrows(InvalidLoanException.class, () -> loanService.borrowBook(1L, 10L));
        verify(loanRepository, never()).save(any());
    }

    @Test
    void returnBook_Success() {
        when(loanRepository.findById(100L)).thenReturn(Optional.of(sampleLoan));
        when(bookRepository.findById(1L)).thenReturn(Optional.of(sampleBook));
        when(loanRepository.save(any(Loan.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Loan returnedLoan = loanService.returnBook(100L);

        assertNotNull(returnedLoan);
        assertEquals(LoanStatus.RETURNED, returnedLoan.getStatus());
        assertEquals(3, sampleBook.getAvailableCopies()); // Incremented from 2 to 3
        assertNotNull(returnedLoan.getReturnDate());
        verify(bookRepository, times(1)).save(sampleBook);
    }
}
