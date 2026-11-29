# EventHive – Event & Ticket Booking Platform

## Project Overview

EventHive is an Event & Ticket Booking Platform built with Node.js, Express.js, TypeScript, and PostgreSQL.

The platform allows users to explore available events, organizers to create and manage their events, and attendees to book tickets.

It provides secure authentication, role-based authorization, event management, ticket booking, and booking cancellation.

## Live Deployment

**Live Backend URL:** `Will be added after deployment`

## Technologies Used

- Node.js
- Express.js
- TypeScript
- PostgreSQL
- `pg` (node-postgres)
- JSON Web Token (JWT)
- bcrypt
- dotenv
- CORS

## Features

- User registration and login
- Role-based authentication (attendee and organizer)
- JWT-based authorization
- Create, read, update, and delete events
- Search events by title and description
- Book event tickets
- Prevent organizers from booking their own events
- Track available seats
- Cancel bookings and restore available seats
- PostgreSQL transactions for booking operations
- Centralized error handling

## Project Structure

```text
Assignment-2/
│
├── src/
│   ├── config/
│   ├── middlewares/
│   ├── modules/
│   │   ├── auth/
│   │   ├── event/
│   │   └── booking/
│   ├── utils/
│   ├── app.ts
│   └── server.ts
│
├── .env
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the Project Directory

```bash
cd Assignment-2
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the root directory.

Add the following variables:

```env
NODE_ENV=development
PORT=4000
DATABASE_URL=your_database_url
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
```

Replace the placeholder values with your actual PostgreSQL database URL and JWT secret.

### 5. Run the Development Server

```bash
npm run dev
```

The server will start at:

```text
http://localhost:4000
```

## Environment Variables

| Variable | Description |
|---|---|
| NODE_ENV | Application environment |
| PORT | Server port |
| DATABASE_URL | PostgreSQL database connection URL |
| JWT_SECRET | Secret key for JWT |
| JWT_EXPIRES_IN | JWT expiration time |

See `.env.example` for the required environment variable format.

---

# API Documentation

**Base URL (Local):**

```text
http://localhost:4000/api/v1
```

### Authentication

#### 1. Register User

- **Method:** POST
- **Endpoint:** `/auth/signup`
- **Access:** Public

Request Body:

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "attendee"
}
```

The `role` field is optional. If omitted, the default role is `attendee`.

Success Response: `201 Created`

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "attendee",
    "created_at": "2026-01-01T10:00:00.000Z",
    "updated_at": "2026-01-01T10:00:00.000Z"
  }
}
```

#### 2. Login User

- **Method:** POST
- **Endpoint:** `/auth/login`
- **Access:** Public

Request Body:

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

Success Response: `200 OK`

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "JWT_TOKEN",
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "attendee"
    }
  }
}
```

---

### Events

#### 3. Create Event

- **Method:** POST
- **Endpoint:** `/events`
- **Access:** Organizer only

Request Header:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

Request Body:

```json
{
  "title": "React Developer Meetup",
  "description": "A meetup for React developers",
  "category": "Technology",
  "date": "2026-12-15T10:00:00",
  "location": "Dhaka",
  "total_seats": 100,
  "price": 500
}
```

Success Response: `201 Created`

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 1,
    "title": "React Developer Meetup",
    "available_seats": 100
  }
}
```

#### 4. Get All Events

- **Method:** GET
- **Endpoint:** `/events`
- **Access:** Public

Optional search query:

```text
GET /events?search=React
```

Success Response: `200 OK`

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": []
}
```

#### 5. Get Single Event

- **Method:** GET
- **Endpoint:** `/events/:id`
- **Access:** Public

Example:

```text
GET /events/1
```

Success Response: `200 OK`

Returns event details, including organizer information.

#### 6. Update Event

- **Method:** PATCH
- **Endpoint:** `/events/:id`
- **Access:** Event owner (Organizer) only

Request Header:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

Request Body (example):

```json
{
  "title": "Updated React Developer Meetup",
  "total_seats": 120,
  "price": 600
}
```

Only the allowed event fields can be updated.

Success Response: `200 OK`

#### 7. Delete Event

- **Method:** DELETE
- **Endpoint:** `/events/:id`
- **Access:** Event owner (Organizer) only

Request Header:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

Events with confirmed bookings cannot be deleted.

Success Response: `200 OK`

---

### Bookings

#### 8. Book Event Tickets

- **Method:** POST
- **Endpoint:** `/bookings`
- **Access:** Authenticated users

Request Header:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

Request Body:

```json
{
  "event_id": 1,
  "tickets": 2
}
```

Success Response: `201 Created`

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "tickets": 2,
    "status": "confirmed"
  }
}
```

#### 9. Get My Bookings

- **Method:** GET
- **Endpoint:** `/bookings`
- **Access:** Authenticated users

Request Header:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

Returns only the authenticated user's bookings, including event information.

Success Response: `200 OK`

#### 10. Cancel Booking

- **Method:** PATCH
- **Endpoint:** `/bookings/:id/cancel`
- **Access:** Booking owner only

Request Header:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

Example:

```text
PATCH /bookings/1/cancel
```

A cancelled booking restores the event's available seats.

Success Response: `200 OK`

---

## Authentication and Authorization

The API uses JSON Web Tokens (JWT) for authentication.

- Users must log in to receive a JWT token.
- Protected routes require an Authorization header.
- Both Bearer tokens and raw tokens are supported.
- Organizers can manage only their own events.
- Attendees and organizers can book events, subject to booking restrictions.
- Users can access and cancel only their own bookings.

## Error Handling

The API uses a centralized error-handling middleware.

Standard error response:

```json
{
  "success": false,
  "message": "Error message"
}
```

Common HTTP status codes:

| Status Code | Description |
|---|---|
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Resource Not Found |
| 409 | Conflict |
| 500 | Internal Server Error |

## Database

The application uses PostgreSQL with three main tables:

- **users:** Stores user information and roles.
- **events:** Stores event details, organizer information, and seat availability.
- **bookings:** Stores ticket booking information and booking status.

Database operations use parameterized SQL queries. Booking and cancellation operations use database transactions to maintain data consistency.

## Interview Video

**Interview Video Link:** `Will be added later`

## GitHub Repository

**Repository URL:** `Will be added later`

---

## Author

**Name:** Taiyeaba Shams

**Project:** EventHive – Event & Ticket Booking Platform