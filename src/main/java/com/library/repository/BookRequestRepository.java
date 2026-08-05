package com.library.repository;

import com.library.model.BookRequest;
import com.library.model.RequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BookRequestRepository extends JpaRepository<BookRequest, Long> {
    List<BookRequest> findByUserId(Long userId);
    List<BookRequest> findByStatus(RequestStatus status);
}
