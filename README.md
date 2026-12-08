# Blood Donation Management System

A full-stack healthcare web application built with **Java 17**, **Spring Boot 3**, **Spring Security**, **Spring Data JPA (Hibernate)**, **Thymeleaf**, **Bootstrap 5**, and **MySQL 8**.

## Key Features

- **Role-Based Access Control (RBAC)** via Spring Security & BCrypt (`ADMIN`, `DONOR`, `RECIPIENT`).
- **Secure Registration**: Public registration is strictly restricted to `DONOR` and `RECIPIENT` roles. The initial `ADMIN` account is provisioned either via environment variables (`APP_ADMIN_EMAIL`, `APP_ADMIN_PASSWORD`) or the one-time `/setup/admin` initialization screen (which locks permanently once an administrator exists).
- **Admin Console**: Live database KPIs, donor search/edit/delete with pagination, registered user directory, blood request approval/rejection/completion workflow, blood inventory threshold management, and donation recording.
- **Donor Portal**: Profile management, availability toggle, automated 90-day donation eligibility calculator, active matching blood requests, and personal donation history.
- **Recipient Portal**: Search available donors by blood group and city with privacy protection (contact phone numbers unlock only after an approved request for that blood group), submit hospital blood requests with urgency levels, and track request statuses (`PENDING`, `APPROVED`, `REJECTED`, `COMPLETED`).

## Project Structure

```text
├── pom.xml
├── sql/
│   └── schema.sql
└── src/main/
    ├── java/com/blooddonation/
    │   ├── BloodDonationApplication.java
    │   ├── config/
    │   │   ├── DataInitializer.java
    │   │   └── GlobalExceptionHandler.java
    │   ├── controller/
    │   │   ├── AdminController.java
    │   │   ├── AuthController.java
    │   │   ├── DonorController.java
    │   │   ├── HomeController.java
    │   │   └── RecipientController.java
    │   ├── dto/
    │   ├── entity/
    │   ├── repository/
    │   ├── security/
    │   │   ├── CustomAuthenticationSuccessHandler.java
    │   │   └── SecurityConfig.java
    │   └── service/
    └── resources/
        ├── application.properties
        ├── static/
        │   ├── css/style.css
        │   ├── images/
        │   └── js/app.js
        └── templates/
            ├── admin/
            ├── auth/
            ├── donor/
            ├── error/
            ├── fragments/
            ├── recipient/
            └── index.html
```

## Prerequisites

- **Java Development Kit (JDK) 17** or newer
- **Apache Maven 3.9+**
- **MySQL Server 8.0+**

## Database Setup

1. Start your MySQL Server and execute `sql/schema.sql`:

```bash
mysql -u root -p < sql/schema.sql
```

This creates the `blood_donation_db` database, all 5 relational tables (`users`, `donors`, `blood_inventory`, `blood_requests`, `donations`) with foreign keys and constraints, and seeds the 8 blood groups in `blood_inventory`.

## Running the Spring Boot Application

1. Export your database credentials (and optional initial admin credentials) as environment variables:

```bash
export DB_URL="jdbc:mysql://localhost:3306/blood_donation_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
export DB_USERNAME="root"
export DB_PASSWORD="your_mysql_password"

# Optional: automatically create initial administrator on first startup
export APP_ADMIN_EMAIL="admin@lifepulsebank.org"
export APP_ADMIN_PASSWORD="ChangeThisStrongPassword!"
```

2. Build and run with Maven:

```bash
mvn clean spring-boot:run
```

3. Open your browser at:

```text
http://localhost:8080
```

4. If you did not set `APP_ADMIN_EMAIL` / `APP_ADMIN_PASSWORD`, visit `http://localhost:8080/setup/admin` once to claim the initial administrator account. Once created, `/setup/admin` permanently locks.
