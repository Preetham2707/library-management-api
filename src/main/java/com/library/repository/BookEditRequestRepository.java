package com.library.repository;

import com.library.model.BookEditRequest;
import com.library.model.RequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BookEditRequestRepository extends JpaRepository<BookEditRequest, Long> {
    List<BookEditRequest> findByUserId(Long userId);
    List<BookEditRequest> findByStatus(RequestStatus status);
}
