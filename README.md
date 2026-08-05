# LibFlow — Smart Library Management Portal

A full-stack, production-ready Spring Boot 3 REST API and Single-Page Application for library catalog management, member borrowing, role-based authorization, and admin approval workflows.

![Java](https://img.shields.io/badge/Java-17-orange)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2.4-brightgreen)
![Spring Security](https://img.shields.io/badge/Spring%20Security-JWT-blue)
![Database](https://img.shields.io/badge/Database-H2%2FPostgreSQL-indigo)

---

## Key Features

### 1. Multi-Role Authentication & Security
- **Member Portal**: Users register/login to their own account. Registration automatically provisions and links a `Member` profile.
- **Master Admin Portal**: Single master administrator account (`admin`) overseeing system-wide operations.
- **Stateless JWT Authorization**: Custom `JwtAuthenticationFilter` protecting administrative endpoints while serving public catalog reads.

### 2. User Self-Service Borrowing
- **Self-Service Borrowing**: Users can only borrow books for themselves (`POST /api/v1/loans/borrow-self`).
- **User Privacy Scoping**: Regular users view strictly their own active loans, due dates (+14 days calculation), and request history.

### 3. Book Addition & Edit Request Approval Workflow
- **User Request Submission**: Users cannot modify the catalog directly. Instead, they submit **Book Addition Requests** or **Book Change Requests** with proposed details and reasons.
- **Admin Approval Inbox**: Admin reviews pending requests. Clicking **Approve** automatically creates and adds the new book (or updates existing book details) in the main catalog.

### 4. Full-Featured Web UI & Admin Dashboard
- Integrated single-page web UI built with Vanilla JS, HSL Tailwind-inspired color system, glassmorphism overlays, and dynamic toast notifications.
- Admin dashboard displaying live metrics: Total Catalog Books, Total Members, Active System Loans, Overdue Items, and Pending Approvals Inbox.

---

## Entity Relationship Diagram

```
  +--------------+          +--------------+          +--------------+
  |     User     | 1      1 |    Member    | 1      N |     Loan     |
  +--------------+----------+--------------+----------+--------------+
  | id (PK)      |          | id (PK)      |          | id (PK)      |
  | username     |          | name         |          | bookId (FK)  |
  | password     |          | email        |          | memberId(FK) |
  | role         |          | membershipDt |          | borrowDate   |
  | memberId(FK) |          +--------------+          | dueDate      |
  +--------------+                                    | status       |
         | 1                                          +--------------+
         |                                                   ^
         v N                                                 |
  +--------------+                                    +--------------+
  | BookRequest  |                                    |     Book     |
  +--------------+                                    +--------------+
  | id (PK)      |                                    | id (PK)      |
  | userId (FK)  |                                    | title        |
  | title        |                                    | author       |
  | status       |                                    | isbn         |
  +--------------+                                    | totalCopies  |
                                                      | availCopies  |
                                                      +--------------+
```

---

## API Endpoints Overview

| Method | Endpoint | Description | Access Level |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Register user account & member profile | Public |
| POST | `/api/v1/auth/login` | Authenticate & get JWT token | Public |
| GET | `/api/v1/books` | Get books catalog | Public |
| POST | `/api/v1/books` | Add new book directly | Admin |
| POST | `/api/v1/loans/borrow-self` | Borrow book for logged-in user | Member |
| GET | `/api/v1/loans/my-loans` | View logged-in user's loans | Member |
| POST | `/api/v1/loans/{id}/return` | Return a borrowed book | Member/Admin |
| GET | `/api/v1/loans` | View all system-wide loans | Admin |
| POST | `/api/v1/requests/book` | Submit request to add a book | Member |
| POST | `/api/v1/requests/edit` | Submit request to edit a book | Member |
| GET | `/api/v1/requests/pending-books` | View pending addition requests | Admin |
| POST | `/api/v1/requests/books/{id}/approve` | Approve book request (Adds to catalog) | Admin |

---

## How to Run

### Option 1: IntelliJ / VS Code
1. Open the project folder in VS Code or IntelliJ IDEA.
2. Run `LibraryApplication.java`.
3. Visit **`http://localhost:8080/`** in your browser.

### Option 2: Command Line (Maven)
```bash
mvn spring-boot:run
```

### Option 3: Docker Compose (PostgreSQL)
```bash
docker-compose up --build
```
