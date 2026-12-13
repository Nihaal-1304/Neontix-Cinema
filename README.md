# NEONTIX Cinema Ticket Booking

NEONTIX is a React + Vite frontend with a Spring Boot + MySQL backend.

## Project folders

- `movie-ticket-booking/` — React customer and admin frontend.
- `movie-booking-backend/` — Spring Boot REST API and persistence layer.

## Requirements

- Node.js 20.19+ (Node 22+ recommended) and npm.
- Java 17 or newer.
- MySQL 8.

## 1. Create the database

Run this in MySQL:

```sql
CREATE DATABASE movie_booking_db;
```

The backend uses Hibernate `ddl-auto=update` to create/update entity tables when it starts. Back up any existing database before changing entity mappings.

## 2. Start the backend (Windows PowerShell)

Open PowerShell in `movie-booking-backend` and set your local environment values. Use the password for your own MySQL account. The JWT key must be Base64 encoded and contain at least 32 random bytes.

```powershell
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "YOUR_MYSQL_PASSWORD"
$bytes = New-Object byte[] 32
[Security.Cryptography.RandomNumberGenerator]::Fill($bytes)
$env:JWT_SECRET = [Convert]::ToBase64String($bytes)

.\mvnw.cmd spring-boot:run
```

Backend base URL: `http://localhost:8081/api`

If your database already has an administrator account, leave admin bootstrap disabled. For a brand-new database only, you can create the first administrator by setting these environment variables before starting the backend:

```powershell
$env:ADMIN_BOOTSTRAP_ENABLED = "true"
$env:ADMIN_BOOTSTRAP_NAME = "Cinema Administrator"
$env:ADMIN_BOOTSTRAP_EMAIL = "admin@example.com"
$env:ADMIN_BOOTSTRAP_PASSWORD = "Use-A-Long-Unique-Password"
```

After the administrator is created, set `ADMIN_BOOTSTRAP_ENABLED` back to `false`.

## 3. Start the frontend

Open another terminal in `movie-ticket-booking`:

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

The `.env.example` file points to `http://localhost:8081/api`. Change `VITE_API_BASE_URL` if your backend runs elsewhere.

Frontend URL: `http://localhost:5173`

## 4. First-time cinema setup

The customer showtime list is database-driven. A movie will show **no upcoming showtimes** until an administrator creates the cinema, screen, seats, and showtime records.

1. Log in at `/admin/login`.
2. Open **Movie Management** and add or verify at least one active movie.
3. Select **Cinema & Showtimes**.
4. Create a cinema with its name, address, city and state.
5. Create a screen for that cinema. Set `Total seats` to the number you will generate.
6. Generate that screen's seats. The number of rows multiplied by seats per row must equal the screen capacity. Example: `A,B,C,D,E,F` and `8` seats per row creates 48 seats.
7. Create a future showtime by selecting a movie and screen, entering a future local date/time, and setting the ticket price.
8. Return to the customer movie list. The new showtime should appear in Movie Details.

A screen's seat layout can only be generated once with the current API. If you need a different layout after generating it, update the database deliberately rather than repeatedly submitting the generator.

## 5. Customer booking flow

1. Register or log in as a CUSTOMER.
2. Select a movie and a database-backed showtime.
3. Select available seats. Booked seats are loaded for that specific showtime.
4. Confirm the booking. The frontend posts the numeric showtime ID and seat IDs to `POST /api/bookings`.
5. The backend checks that the seats belong to the selected screen, are active and not already confirmed for the showtime. It calculates the price from the server-side showtime price and saves the booking and booking-seat rows in one transaction.
6. The digital ticket displays the saved booking reference. Booking History loads from `GET /api/bookings/my`.

The current booking flow confirms reservations directly; no payment gateway is integrated in this project package.

## 6. Main API routes

| Method | Route | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/customer/login` | Public |
| POST | `/api/auth/login` | Public (ADMIN role check in service) |
| GET | `/api/movies` | Public |
| GET | `/api/cinemas` | Public |
| GET | `/api/screens` | Public |
| GET | `/api/screens/{screenId}/seats?showtimeId={id}` | Public |
| GET | `/api/showtimes/movie/{movieId}` | Public |
| POST | `/api/bookings` | CUSTOMER |
| GET | `/api/bookings/my` | CUSTOMER |
| GET | `/api/bookings/{bookingReference}` | CUSTOMER (owner only) |
| POST/PUT/DELETE | `/api/movies/**` | ADMIN |
| POST/PUT/DELETE | `/api/cinemas/**` | ADMIN |
| POST/PUT/DELETE | `/api/screens/**` | ADMIN |
| POST/PUT/DELETE | `/api/showtimes/**` | ADMIN |

## Notes

- JWTs are held in `sessionStorage` for the current browser session; the shared frontend API helper attaches the token to authenticated requests.
- Local CORS is configured for `http://localhost:5173`. Change the allowed origin in `SecurityConfig.java` when deploying to a different frontend domain.
- Do not commit `.env`, passwords, JWT secrets, or production credentials.
- The zip deliberately excludes `node_modules/` and Maven `target/`. Run `npm install` and the Maven wrapper to restore build dependencies.
