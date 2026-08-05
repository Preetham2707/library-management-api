package com.library.service;

import com.library.exception.ResourceNotFoundException;
import com.library.model.*;
import com.library.repository.BookEditRequestRepository;
import com.library.repository.BookRepository;
import com.library.repository.BookRequestRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class BookRequestService {

    private final BookRequestRepository bookRequestRepository;
    private final BookEditRequestRepository bookEditRequestRepository;
    private final BookRepository bookRepository;
    private final AuthService authService;

    public BookRequestService(BookRequestRepository bookRequestRepository, BookEditRequestRepository bookEditRequestRepository, BookRepository bookRepository, AuthService authService) {
        this.bookRequestRepository = bookRequestRepository;
        this.bookEditRequestRepository = bookEditRequestRepository;
        this.bookRepository = bookRepository;
        this.authService = authService;
    }

    public BookRequest createBookRequest(BookRequest request) {
        User user = authService.getCurrentUser();
        request.setUserId(user.getId());
        request.setUsername(user.getUsername());
        request.setStatus(RequestStatus.PENDING);
        return bookRequestRepository.save(request);
    }

    public BookEditRequest createBookEditRequest(BookEditRequest request) {
        User user = authService.getCurrentUser();
        // Verify book exists
        bookRepository.findById(request.getBookId())
                .orElseThrow(() -> new ResourceNotFoundException("Book not found with id: " + request.getBookId()));

        request.setUserId(user.getId());
        request.setUsername(user.getUsername());
        request.setStatus(RequestStatus.PENDING);
        return bookEditRequestRepository.save(request);
    }

    public List<BookRequest> getMyBookRequests() {
        User user = authService.getCurrentUser();
        return bookRequestRepository.findByUserId(user.getId());
    }

    public List<BookEditRequest> getMyBookEditRequests() {
        User user = authService.getCurrentUser();
        return bookEditRequestRepository.findByUserId(user.getId());
    }

    public List<BookRequest> getPendingBookRequests() {
        return bookRequestRepository.findByStatus(RequestStatus.PENDING);
    }

    public List<BookEditRequest> getPendingEditRequests() {
        return bookEditRequestRepository.findByStatus(RequestStatus.PENDING);
    }

    @Transactional
    public BookRequest approveBookRequest(Long requestId, String adminNote) {
        BookRequest req = bookRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Book request not found: " + requestId));

        if (req.getStatus() != RequestStatus.PENDING) {
            throw new IllegalArgumentException("Request has already been processed.");
        }

        // Automatically create and save the book to the main catalog!
        Book newBook = new Book(
                req.getTitle(),
                req.getAuthor(),
                req.getIsbn(),
                req.getRequestedCopies(),
                req.getRequestedCopies()
        );
        bookRepository.save(newBook);

        req.setStatus(RequestStatus.APPROVED);
        req.setAdminNote(adminNote != null ? adminNote : "Approved and added to main catalog.");
        return bookRequestRepository.save(req);
    }

    @Transactional
    public BookRequest rejectBookRequest(Long requestId, String adminNote) {
        BookRequest req = bookRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Book request not found: " + requestId));

        req.setStatus(RequestStatus.REJECTED);
        req.setAdminNote(adminNote != null ? adminNote : "Request declined by administrator.");
        return bookRequestRepository.save(req);
    }

    @Transactional
    public BookEditRequest approveEditRequest(Long requestId, String adminNote) {
        BookEditRequest req = bookEditRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Edit request not found: " + requestId));

        Book book = bookRepository.findById(req.getBookId())
                .orElseThrow(() -> new ResourceNotFoundException("Associated book not found: " + req.getBookId()));

        if (req.getProposedTitle() != null && !req.getProposedTitle().trim().isEmpty()) {
            book.setTitle(req.getProposedTitle().trim());
        }
        if (req.getProposedAuthor() != null && !req.getProposedAuthor().trim().isEmpty()) {
            book.setAuthor(req.getProposedAuthor().trim());
        }
        if (req.getProposedIsbn() != null && !req.getProposedIsbn().trim().isEmpty()) {
            book.setIsbn(req.getProposedIsbn().trim());
        }
        if (req.getProposedCopies() != null && req.getProposedCopies() > 0) {
            int diff = req.getProposedCopies() - book.getTotalCopies();
            book.setTotalCopies(req.getProposedCopies());
            book.setAvailableCopies(Math.max(0, book.getAvailableCopies() + diff));
        }

        bookRepository.save(book);

        req.setStatus(RequestStatus.APPROVED);
        req.setAdminNote(adminNote != null ? adminNote : "Edit request approved and applied to catalog.");
        return bookEditRequestRepository.save(req);
    }

    @Transactional
    public BookEditRequest rejectEditRequest(Long requestId, String adminNote) {
        BookEditRequest req = bookEditRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Edit request not found: " + requestId));

        req.setStatus(RequestStatus.REJECTED);
        req.setAdminNote(adminNote != null ? adminNote : "Edit request declined by administrator.");
        return bookEditRequestRepository.save(req);
    }
}
