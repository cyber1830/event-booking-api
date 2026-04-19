# Event Booking System Backend API

A Node.js/Express backend API for an event booking system supporting two user roles: Event Organizers and Customers.

## Design Decisions

### Tech Stack
- **Node.js/Express**: Chosen for its simplicity, vast ecosystem, and asynchronous nature suitable for I/O operations.
- **MongoDB/Mongoose**: NoSQL database for flexible schema design, easy scaling, and good fit for event/booking data.
- **JWT Authentication**: Stateless authentication with role-based access control.
- **Simple In-Memory Queue**: Custom queue implementation for background job processing to handle email simulations asynchronously.
- **bcryptjs**: For password hashing.
- **express-validator**: For input validation.

### Architecture
- **MVC-like structure**: Models for data, routes for API endpoints, middleware for auth/authorization.
- **Role-based access**: 
  - Organizers: Create/update/delete events, view bookings for their events.
  - Customers: Browse events, book tickets, view/manage their bookings.
- **Background jobs**: Using Bull queues for booking confirmations and event update notifications.
- **Security**: Helmet for security headers, CORS for cross-origin requests, input validation.

### Database Schema
- **User**: name, email, password (hashed), role (organizer/customer)
- **Event**: title, description, date, location, capacity, price, organizer (ref), bookedCount
- **Booking**: event (ref), customer (ref), tickets, totalAmount, status

### API Endpoints
- **Auth**: /api/auth/register, /api/auth/login
- **Events**: GET /api/events (public), POST/PUT/DELETE /api/events (organizer)
- **Bookings**: GET /api/bookings/my (customer), GET /api/bookings/organizer (organizer), POST /api/bookings (customer)

### Background Tasks
- **Booking Confirmation**: Triggered on successful booking, simulates email sending using simple queue.
- **Event Update Notification**: Triggered on event update, notifies all booked customers using simple queue.

## Setup Instructions

1. Install dependencies: `npm install`
2. Set up MongoDB locally or use MongoDB Atlas (free tier available)
3. Update .env with your MongoDB connection string
4. Run the server: `npm run dev` (development) or `npm start` (production)

## Environment Variables
- MONGODB_URI: MongoDB connection string
- JWT_SECRET: Secret key for JWT tokens
- PORT: Server port (default 3000)

## Testing
Use tools like Postman to test the APIs. Register users with different roles and test the endpoints accordingly.

### Demo Steps with Postman:
1. Register an organizer: POST /api/auth/register 
   - Body: {"name":"Organizer","email":"org@example.com","password":"password","role":"organizer"}
2. Login organizer: POST /api/auth/login 
   - Body: {"email":"org@example.com","password":"password"}
   - Copy the token from response
3. Create event: POST /api/events 
   - Header: Authorization: Bearer <token>
   - Body: {"title":"Tech Conference","description":"Annual tech event","date":"2026-05-01T10:00:00Z","location":"Convention Center","capacity":100,"price":50}
4. Register customer: POST /api/auth/register 
   - Body: {"name":"Customer","email":"cust@example.com","password":"password","role":"customer"}
5. Login customer: POST /api/auth/login 
   - Body: {"email":"cust@example.com","password":"password"}
   - Copy customer token
6. Browse events: GET /api/events
7. Book tickets: POST /api/bookings 
   - Header: Authorization: Bearer <customer_token>
   - Body: {"eventId":"<event_id>","tickets":2}
   - Check console for booking confirmation log
8. Update event (as organizer): PUT /api/events/<event_id> 
   - Header: Authorization: Bearer <organizer_token>
   - Body: {"description":"Updated description"}
   - Check console for notification logs

## Demo
Record a 2-5 minute video showing the API functionality, including user registration, event management, booking, and background job logs.