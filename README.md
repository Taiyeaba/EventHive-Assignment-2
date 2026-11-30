# EventHive – Event & Ticket Booking Platform

## Project Overview

EventHive is an Event & Ticket Booking Platform built with Node.js, Express.js, TypeScript, and PostgreSQL.

The platform allows users to explore available events, organizers to create and manage their events, and attendees to book tickets.

It provides secure authentication, role-based authorization, event management, ticket booking, and booking cancellation.

## Live Deployment

🌐 **Live Demo:** [Click Here](https://deploy-olive-phi-50.vercel.app/)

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
- **Endpoint:** `http://localhost:4000/api/v1/auth/signup`
- **Access:** Public

Request Body:

```json
{
  "name": "Nusrat Jahan",
  "email": "nusrat2026@eventhive.com",
  "password": "NusratPass123",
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
    "id": 7,
    "name": "Nusrat Jahan",
    "email": "nusrat2026@eventhive.com",
    "role": "attendee",
    "created_at": "2026-11-29T13:00:55.123Z",
    "updated_at": "2026-11-29T13:00:55.123Z"
  }
}
```

#### 2. Login User

- **Method:** POST
- **Endpoint:** `http://localhost:4000/api/v1/auth/login`
- **Access:** Public

Request Body:

```json
{

  "email": "nusrat2026@eventhive.com",
  "password": "NusratPass123"

}
```

Success Response: `200 OK`

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": 7,
      "name": "Nusrat Jahan",
      "email": "nusrat2026@eventhive.com",
      "role": "attendee"
    },
    "token": "my-token"
  }
}
```

---

### Events

#### 3. Create Event

- **Method:** POST
- **Endpoint:** `http://localhost:4000/api/v1/events`
- **Access:** Organizer only

Request Header:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

Request Body:

```json
{
  "title": "JavaScript Workshop",
  "description": "A practical JavaScript learning workshop",
  "category": "Technology",
  "date": "2026-12-25T10:00:00",
  "location": "Dhaka",
  "total_seats": 120,
  "price": 400
}
```

Success Response: `201 Created`

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 9,
    "title": "JavaScript Workshop",
    "description": "A practical JavaScript learning workshop",
    "category": "Technology",
    "date": "2026-12-25T04:00:00.000Z",
    "location": "Dhaka",
    "total_seats": 120,
    "available_seats": 120,
    "price": "400.00",
    "organizer_id": 4,
    "created_at": "2026-11-29T13:07:28.430Z",
    "updated_at": "2026-11-29T13:07:28.430Z"
  }
}
```

### 4. Get All Events

- **Method:** `GET`
- **Endpoint:** `http://localhost:4000/api/v1/events`
- **Access:** Public

**Success Response: `200 OK`**

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": 9,
      "title": "JavaScript Workshop",
      "description": "A practical JavaScript learning workshop",
      "category": "Technology",
      "date": "2026-12-25T04:00:00.000Z",
      "location": "Dhaka",
      "total_seats": 120,
      "available_seats": 120,
      "price": "400.00",
      "organizer_id": 4,
      "created_at": "2026-11-29T13:07:28.430Z",
      "updated_at": "2026-11-29T13:07:28.430Z"
    },
    {
      "id": 8,
      "title": "Node.js Developer Meetup",
      "description": "A meetup for Node.js developers",
      "category": "Technology",
      "date": "2026-12-20T04:00:00.000Z",
      "location": "Dhaka",
      "total_seats": 80,
      "available_seats": 80,
      "price": "300.00",
      "organizer_id": 4,
      "created_at": "2026-11-29T12:33:40.499Z",
      "updated_at": "2026-11-29T12:33:40.499Z"
    },
    {
      "id": 7,
      "title": "Past Event Test",
      "description": "Testing past event booking",
      "category": "Technology",
      "date": "2026-11-20T04:00:00.000Z",
      "location": "Dhaka",
      "total_seats": 10,
      "available_seats": 10,
      "price": "100.00",
      "organizer_id": 1,
      "created_at": "2026-11-29T09:57:34.459Z",
      "updated_at": "2026-11-29T09:57:34.459Z"
    },
    {
      "id": 4,
      "title": "Node.js Developer Conference",
      "description": "Explore Node.js, Express and backend development",
      "category": "Technology",
      "date": "2026-12-25T03:00:00.000Z",
      "location": "Dhaka",
      "total_seats": 200,
      "available_seats": 200,
      "price": "800.00",
      "organizer_id": 1,
      "created_at": "2026-11-28T11:20:52.069Z",
      "updated_at": "2026-11-28T11:20:52.069Z"
    },
    {
      "id": 3,
      "title": "Node.js Developer Conference",
      "description": "Explore Node.js, Express and backend development",
      "category": "Technology",
      "date": "2026-12-25T03:00:00.000Z",
      "location": "Dhaka",
      "total_seats": 200,
      "available_seats": 200,
      "price": "800.00",
      "organizer_id": 1,
      "created_at": "2026-11-28T11:20:47.846Z",
      "updated_at": "2026-11-28T11:20:47.846Z"
    },
    {
      "id": 2,
      "title": "JavaScript Beginner Workshop",
      "description": "Learn JavaScript fundamentals with practical coding sessions",
      "category": "Workshop",
      "date": "2026-12-20T05:00:00.000Z",
      "location": "Chittagong",
      "total_seats": 50,
      "available_seats": 50,
      "price": "300.00",
      "organizer_id": 1,
      "created_at": "2026-11-28T11:20:38.682Z",
      "updated_at": "2026-11-29T11:39:34.029Z"
    },
    {
      "id": 1,
      "title": "Updated React Developer Meetup",
      "description": "A meetup for React developers",
      "category": "Technology",
      "date": "2026-12-15T04:00:00.000Z",
      "location": "Dhaka",
      "total_seats": 120,
      "available_seats": 112,
      "price": "500.00",
      "organizer_id": 1,
      "created_at": "2026-11-28T09:36:44.490Z",
      "updated_at": "2026-11-29T09:51:33.676Z"
    }
  ]
}
```

**Optional Search Query**

- **Endpoint:** `http://localhost:4000/api/v1/events?search=React`
- **Access:** Public

**Search Success Response: `200 OK`**

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "Updated React Developer Meetup",
      "description": "A meetup for React developers",
      "category": "Technology",
      "date": "2026-12-15T04:00:00.000Z",
      "location": "Dhaka",
      "total_seats": 120,
      "available_seats": 112,
      "price": "500.00",
      "organizer_id": 1,
      "created_at": "2026-11-28T09:36:44.490Z",
      "updated_at": "2026-11-29T09:51:33.676Z"
    }
  ]
}
```
### 5. Get Single Event

- **Method:** `GET`
- **Endpoint:** `http://localhost:4000/api/v1/events/9`
- **Access:** Public

**Success Response: `200 OK`**

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 9,
    "title": "JavaScript Workshop",
    "description": "A practical JavaScript learning workshop",
    "category": "Technology",
    "date": "2026-12-25T04:00:00.000Z",
    "location": "Dhaka",
    "total_seats": 120,
    "available_seats": 120,
    "price": "400.00",
    "organizer_id": 4,
    "created_at": "2026-11-29T13:07:28.430Z",
    "updated_at": "2026-11-29T13:07:28.430Z",
    "organizer": {
      "id": 4,
      "name": "tanjim",
      "email": "tanjim@eventhive.com"
    }
  }
}
```

### 6. Update Event

- **Method:** `PATCH`
- **Endpoint:** `http://localhost:4000/api/v1/events/9`
- **Access:** Organizer only (Event owner)

**Request Headers:**

```http
Authorization: Bearer <organizer_token>
Content-Type: application/json
```

**Request Body:**

```json
{
  "title": "Updated JavaScript Workshop"
}
```

**Success Response: `200 OK`**

```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": 9,
    "title": "Updated JavaScript Workshop",
    "description": "A practical JavaScript learning workshop",
    "category": "Technology",
    "date": "2026-12-25T04:00:00.000Z",
    "location": "Dhaka",
    "total_seats": 120,
    "available_seats": 120,
    "price": "400.00",
    "organizer_id": 4,
    "created_at": "2026-11-29T13:07:28.430Z",
    "updated_at": "2026-11-29T22:01:27.171Z"
  }
}
```
### 7. Delete Event

- **Method:** `DELETE`
- **Endpoint:** `http://localhost:4000/api/v1/events/8`
- **Access:** Organizer only (Event owner)

**Request Headers:**

```http
Authorization: Bearer <organizer_token>
```

**Success Response: `200 OK`**

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```



### 8. Book Tickets

- **Method:** `POST`
- **Endpoint:** `http://localhost:4000/api/v1/bookings`
- **Access:** Authenticated Users (Attendee or Organizer)

**Request Headers:**

```http
Authorization: Bearer <attendee_token>
Content-Type: application/json
```

**Request Body:**

```json
{
  "event_id": 9,
  "tickets": 2
}
```

**Success Response: `201 Created`**

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 10,
    "event_id": 9,
    "attendee_id": 7,
    "tickets_booked": 2,
    "total_price": "800.00",
    "status": "confirmed",
    "created_at": "2026-11-29T22:15:40.259Z",
    "updated_at": "2026-11-29T22:15:40.259Z"
  }
}
```

### 9. Get My Bookings

- **Method:** GET
- **Endpoint:** `http://localhost:4000/api/v1/bookings`
- **Access:** Authenticated users only

**Example Request:**
```http
GET /api/v1/bookings
```

**Success Response:** `200 OK`

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 10,
      "event": {
        "id": 9,
        "title": "Updated JavaScript Workshop",
        "date": "2026-12-25T10:00:00",
        "location": "Dhaka"
      },
      "tickets_booked": 2,
      "total_price": "800.00",
      "status": "confirmed",
      "created_at": "2026-11-29T22:15:40.259Z"
    }
  ]
}
```

### 10. Cancel Booking

- **Method:** PATCH
- **Endpoint:** `http://localhost:4000/api/v1/bookings/10/cancel`
- **Access:** Authenticated booking owner only

**Example Request:**
```http
PATCH /api/v1/bookings/10/cancel
```

**Success Response:** `200 OK`

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": 10,
    "event_id": 9,
    "attendee_id": 7,
    "tickets_booked": 2,
    "total_price": "800.00",
    "status": "cancelled",
    "created_at": "2026-11-29T22:15:40.259Z",
    "updated_at": "2026-11-29T22:20:40.943Z"
  }
}
```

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

**Interview Video Link:** [Click Here](https://drive.google.com/file/d/1Qw0TYsvAmZGRNI8gh1eP1IvuvzBvdBB6/view?usp=drive_link)


## GitHub Repository

💻 **GitHub Repository:** [Click Here](https://github.com/Taiyeaba/EventHive-Assignment-2.git)

---

## Author

**Name:** Taiyeaba Shams

**Project:** EventHive – Event & Ticket Booking Platform