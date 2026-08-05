package com.library.config;

import com.library.model.Book;
import com.library.model.Member;
import com.library.model.Role;
import com.library.model.User;
import com.library.repository.BookRepository;
import com.library.repository.MemberRepository;
import com.library.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final BookRepository bookRepository;
    private final MemberRepository memberRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository, BookRepository bookRepository, MemberRepository memberRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.bookRepository = bookRepository;
        this.memberRepository = memberRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (memberRepository.count() == 0) {
            memberRepository.save(new Member("Alice Smith", "alice@example.com"));
            memberRepository.save(new Member("Bob Jones", "bob@example.com"));
        }

        if (!userRepository.existsByUsername("admin")) {
            User admin = new User("admin", passwordEncoder.encode("admin123"), Role.ROLE_ADMIN);
            userRepository.save(admin);
        }

        if (!userRepository.existsByUsername("user")) {
            Member member = memberRepository.findAll().stream().findFirst().orElse(null);
            User user = new User("user", passwordEncoder.encode("user123"), Role.ROLE_MEMBER, member != null ? member.getId() : null);
            userRepository.save(user);
        }

        if (bookRepository.count() == 0) {
            bookRepository.save(new Book("Clean Code", "Robert C. Martin", "978-0132350884", 5, 5));
            bookRepository.save(new Book("Designing Data-Intensive Applications", "Martin Kleppmann", "978-1449373320", 3, 3));
            bookRepository.save(new Book("Domain-Driven Design", "Eric Evans", "978-0321125217", 2, 2));
        }

        if (memberRepository.count() == 0) {
            memberRepository.save(new Member("Alice Smith", "alice@example.com"));
            memberRepository.save(new Member("Bob Jones", "bob@example.com"));
        }
    }
}
