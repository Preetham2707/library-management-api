package com.library.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "book_edit_requests")
public class BookEditRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long bookId;

    @Column(nullable = false)
    private Long userId;

    @Column(nullable = false)
    private String username;

    private String proposedTitle;
    private String proposedAuthor;
    private String proposedIsbn;
    private Integer proposedCopies;

    @Column(columnDefinition = "TEXT")
    private String reason;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RequestStatus status = RequestStatus.PENDING;

    private String adminNote;
    private LocalDateTime createdAt = LocalDateTime.now();

    public BookEditRequest() {}

    public BookEditRequest(Long bookId, Long userId, String username, String proposedTitle, String proposedAuthor, String proposedIsbn, Integer proposedCopies, String reason) {
        this.bookId = bookId;
        this.userId = userId;
        this.username = username;
        this.proposedTitle = proposedTitle;
        this.proposedAuthor = proposedAuthor;
        this.proposedIsbn = proposedIsbn;
        this.proposedCopies = proposedCopies;
        this.reason = reason;
        this.status = RequestStatus.PENDING;
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getBookId() { return bookId; }
    public void setBookId(Long bookId) { this.bookId = bookId; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getProposedTitle() { return proposedTitle; }
    public void setProposedTitle(String proposedTitle) { this.proposedTitle = proposedTitle; }

    public String getProposedAuthor() { return proposedAuthor; }
    public void setProposedAuthor(String proposedAuthor) { this.proposedAuthor = proposedAuthor; }

    public String getProposedIsbn() { return proposedIsbn; }
    public void setProposedIsbn(String proposedIsbn) { this.proposedIsbn = proposedIsbn; }

    public Integer getProposedCopies() { return proposedCopies; }
    public void setProposedCopies(Integer proposedCopies) { this.proposedCopies = proposedCopies; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }

    public RequestStatus getStatus() { return status; }
    public void setStatus(RequestStatus status) { this.status = status; }

    public String getAdminNote() { return adminNote; }
    public void setAdminNote(String adminNote) { this.adminNote = adminNote; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
