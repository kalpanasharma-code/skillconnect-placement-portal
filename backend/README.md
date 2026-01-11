# SkillConnect Backend API

The robust, TypeScript-powered RESTful API server for the SkillConnect Placement Portal.

## Key Features

- **RBAC Authentication**: Secure JWT-based authentication with distinct Student, Recruiter, and Admin roles.
- **Data Integrity**: Comprehensive input validation using `express-validator` and MongoDB schema enforcement.
- **Security First**: Implements `helmet` for HTTP headers, `cors` for resource sharing, and `bcrypt` for password hashing.
- **Advanced Logging**: Built-in system logging to track administrative actions and critical events.
- **Scalable Architecture**: Modular controller-service pattern for easy maintenance and scalability.

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: MongoDB (Mongoose ODM)
- **Authentication**: JSON Web Tokens (JWT)
- **Validation**: express-validator
- **Security**: helmet, bcryptjs, cors, express-rate-limit

## Installation & Setup

1. **Install Dependencies**:
   ```bash
   cd backend
   npm install
   ```

2. **Configure Environment**:
   Create a `.env` file based on `.env.example`:
   ```bash
   cp .env.example .env
   ```
   **Required Variables**:
   ```env
   PORT=5000
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_secure_secret_key
   NODE_ENV=development
   ```

3. **Database Seeding**:
   Populate the database with initial test data including users, jobs, and applications.
   ```bash
   npm run seed
   ```

4. **Start Server**:
   ```bash
   npm run dev
   ```

## API Endpoints

### Authentication
- `POST /api/auth/profile` - Register a new user
- `POST /api/auth/login` - Authenticate user & get token
- `GET /api/auth/me` - Get current user details

### Jobs
- **Public/Student**:
  - `GET /api/jobs` - List all jobs
  - `GET /api/jobs/:id` - View job details
- **Recruiter/Admin**:
  - `POST /api/jobs` - Post a new job
  - `PUT /api/jobs/:id` - Update job details
  - `DELETE /api/jobs/:id` - Remove a job

### Applications
- **Student**:
  - `POST /api/applications` - Apply for a job
  - `GET /api/applications` - View my applications
- **Recruiter/Admin**:
  - `GET /api/applications/job/:jobId` - View applicants for a job
  - `PUT /api/applications/:id/status` - Update application status (Shortlisted/Accepted/Rejected)

### Announcements
- `GET /api/announcements` - Fetch latest announcements
- `POST /api/announcements` - Create announcement (Admin only)
- `DELETE /api/announcements/:id` - Delete announcement (Admin only)

### Admin & Analytics
- **User Management**:
  - `GET /api/admin/users` - List system users
  - `POST /api/admin/users` - Create a single user
  - `POST /api/admin/users/bulk` - Bulk import students
  - `PUT /api/admin/users/:id` - Update user details
  - `PATCH /api/admin/users/:id/status` - Approve/Suspend users
  - `DELETE /api/admin/users/:id` - Delete user account
- **Insights**:
  - `GET /api/admin/dashboard/stats` - Key performance metrics
  - `GET /api/admin/analytics/trends` - Placement & skill trends
  - `GET /api/admin/logs` - View system activity logs

## Test Credentials

**Admin**
- Email: `admin@skillconnect.com`
- Password: `admin123`

**Recruiter**
- Email: `hr@techcorp.com`
- Password: `recruiter123`

**Student**
- Email: `john.doe@student.com`
- Password: `student123`

## System Structure

```text
backend/
├── src/
│   ├── config/          # DB & App Configuration
│   ├── controllers/     # Route Logic & Request Handling
│   ├── middleware/      # Auth, Logging, Validation
│   ├── models/          # Mongoose Data Schemas
│   ├── routes/          # API Route Definitions
│   ├── scripts/         # DB Seeding & Maintenance
│   ├── utils/           # Helpers (Logger, Token, etc.)
│   └── server.ts        # Entry Point
```

## License

MIT License
