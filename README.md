# Youware Life Log Server

Backend API for Youware Life Log App built with NestJS, TypeScript, and Prisma.

## Features

- 🔐 JWT Authentication (Guest & Registered users)
- ✅ Task Management (CRUD operations)
- 📅 Daily Check-ins with mood tracking
- 👤 User Profile & Settings Management
- 🔄 Data Sync between client and server
- 📚 API Documentation with Swagger
- 🗄️ SQLite Database (easy for development)

## Tech Stack

- **Framework**: NestJS + TypeScript
- **Database**: SQLite (dev) / PostgreSQL (prod)
- **ORM**: Prisma
- **Authentication**: JWT + Passport
- **Validation**: class-validator & class-transformer
- **Documentation**: Swagger/OpenAPI

## Quick Start

### Prerequisites

- Node.js 16+
- npm or pnpm

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env
   ```

4. Generate Prisma client and create database:
   ```bash
   npx prisma generate
   npx prisma db push
   ```

5. Start the development server:
   ```bash
   npm run start:dev
   ```

The server will start on `http://localhost:3001`

## API Documentation

Visit `http://localhost:3001/api/docs` for interactive Swagger documentation.

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login user (guest or registered)
- `POST /api/auth/register` - Register new user
- `POST /api/auth/validate` - Validate JWT token

### Tasks
- `GET /api/tasks` - Get all tasks
- `POST /api/tasks` - Create new task
- `GET /api/tasks/:id` - Get task by ID
- `PATCH /api/tasks/:id` - Update task
- `PATCH /api/tasks/:id/toggle` - Toggle task completion
- `DELETE /api/tasks/:id` - Delete task

### Check-ins
- `GET /api/check-ins` - Get all check-ins
- `POST /api/check-ins` - Create new check-in
- `GET /api/check-ins/date/:date` - Get check-in by date
- `POST /api/check-ins/upsert` - Create or update check-in by date
- `GET /api/check-ins/:id` - Get check-in by ID
- `PATCH /api/check-ins/:id` - Update check-in
- `DELETE /api/check-ins/:id` - Delete check-in

### Users
- `GET /api/users/profile` - Get user profile
- `PATCH /api/users/profile` - Update user profile
- `GET /api/users/settings` - Get user settings
- `PATCH /api/users/settings` - Update user settings
- `GET /api/users/stats` - Get user statistics

### Sync
- `POST /api/sync/upload` - Upload local data to server
- `GET /api/sync/download` - Download server data

## Database Schema

The application uses the following main entities:

- **User**: User information and authentication
- **Task**: Task management with completion tracking
- **CheckIn**: Daily check-ins with mood and notes
- **UserSettings**: User preferences and settings

## Development

### Commands

- `npm run start:dev` - Start development server
- `npm run build` - Build for production
- `npm run start:prod` - Start production server
- `npm run test` - Run tests
- `npm run lint` - Run linter
- `npm run format` - Format code

### Database Management

- `npx prisma studio` - Open Prisma Studio
- `npx prisma generate` - Generate Prisma client
- `npx prisma db push` - Push schema changes to database
- `npx prisma migrate dev` - Create and run database migration

## Environment Variables

Key environment variables:

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-super-secret-jwt-key"
JWT_EXPIRES_IN="7d"
PORT=3001
FRONTEND_URL="http://localhost:5173"
```

## Authentication

The API supports two types of authentication:

1. **Guest Login**: Just provide a name
2. **Registered Login**: Email and password required

All protected endpoints require a valid JWT token in the `Authorization` header:
```
Authorization: Bearer <your-jwt-token>
```

## Deployment

For production deployment:

1. Update `DATABASE_URL` to PostgreSQL
2. Set strong `JWT_SECRET`
3. Build the application: `npm run build`
4. Start with: `npm run start:prod`

## License

MIT