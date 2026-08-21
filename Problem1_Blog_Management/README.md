# Blog Management System

A REST API and Server-Rendered Interface for a Personal Blogging Platform using Node.js, Express, MongoDB, and EJS.

## Prerequisites
- Node.js (v14 or higher)
- MongoDB (running locally or a cloud instance)

## Setup Instructions

1. **Install Dependencies**
   Navigate to the project folder and run:
   ```bash
   npm install
   ```

2. **Environment Variables**
   Create a `.env` file based on the provided `.env.example`:
   ```bash
   cp .env.example .env
   ```
   Update the variables if needed.
   - `PORT`: Port to run the server (default 3000)
   - `MONGODB_URI`: MongoDB connection string
   - `JWT_SECRET`: Secret key for JWT signing
   - `JWT_EXPIRES_IN`: Expiry time for JWT

3. **Start the Server**
   ```bash
   npm start
   # or for development:
   node server.js
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login and get JWT token (set in cookie)
- `GET /api/auth/profile` - Get logged-in user profile
- `POST /api/auth/logout` - Logout (clear cookie)

### Blog Posts
- `POST /api/posts` - Create a new post
- `GET /api/posts` - Get all posts of the logged-in user
- `GET /api/posts/:id` - Get a post by ID
- `PUT /api/posts/:id` - Update a post
- `DELETE /api/posts/:id` - Delete a post
- `POST /api/posts/:id/image` - Upload a featured image (multipart/form-data)

## View Routes (EJS)
- `/login` - Login page
- `/register` - Registration page
- `/posts` - Public page to view all published posts
- `/dashboard` - Protected dashboard to manage your own posts

## Features
- **Authentication**: JWT based auth with `bcrypt` password hashing.
- **Image Upload**: Using `multer` with file size (2MB max) and MIME type validation (JPEG, PNG, WEBP).
- **Security**: Basic rate limiting for auth routes, `helmet` for HTTP headers, `express-validator` for request validation.
- **Authorization**: Only the author or an admin can edit/delete a post.

## Testing with Postman/cURL
You can use the browser to register, login, create posts, upload images, and delete posts via the UI. Alternatively, you can use Postman by setting up requests to the API endpoints and using cookie-based auth or Bearer token header.
