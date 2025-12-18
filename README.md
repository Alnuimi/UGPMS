# Sila - University Graduation Project Management System

نظام إدارة مشاريع التخرج في الجامعات

## 🏗️ Architecture

This project follows **Clean Architecture** principles with **Domain-Driven Design (DDD)**:

- **Domain Layer**: Core business logic, entities, value objects, and domain events
- **Application Layer**: Use cases, commands, queries (CQRS pattern with MediatR)
- **Infrastructure Layer**: Data access (Entity Framework Core), external services
- **API Layer**: RESTful API endpoints
- **Frontend**: React.js with TypeScript, Vite, Tailwind CSS

## 🚀 Features

### Identity & Authentication
- Custom User Identity System
- JWT Authentication with Refresh Tokens
- Role-Based Access Control (RBAC) with Permissions
- Email & WhatsApp Verification
- Password Reset & Change Password
- User Locking/Unlocking

### Academic Context
- Colleges Management
- Departments Management
- Students Management
- University Staff Management

### Projects Context
- Graduation Projects Management
- Team Creation & Management
- Project Proposals (General & Team-Specific)
- Deliverables Submission & Evaluation
- Discussion Committees

### Notifications
- Real-time notifications system
- User-specific notifications

## 🛠️ Technology Stack

### Backend
- **.NET 9.0**
- **ASP.NET Core Web API**
- **Entity Framework Core** (SQL Server)
- **MediatR** (CQRS)
- **AutoMapper**
- **BCrypt.Net** (Password Hashing)
- **JWT** (Authentication)

### Frontend
- **React.js 18**
- **TypeScript**
- **Vite**
- **Tailwind CSS**
- **React Query**
- **React Router**
- **Axios**

## 📋 Prerequisites

- .NET 9.0 SDK
- Node.js 18+ and npm
- SQL Server (LocalDB or Express)
- Visual Studio 2022 or VS Code

## 🔧 Setup Instructions

### Backend Setup

1. Clone the repository
2. Update `appsettings.json` with your database connection string:
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=YOUR_SERVER;Database=SilaDb;Trusted_Connection=True;MultipleActiveResultSets=true;TrustServerCertificate=True"
  },
  "Jwt": {
    "SecretKey": "YourSuperSecretKeyThatIsAtLeast32CharactersLongForHS256Algorithm!",
    "Issuer": "Sila",
    "Audience": "Sila",
    "AccessTokenExpiryMinutes": "15",
    "RefreshTokenExpiryDays": "7"
  }
}
```

3. Run migrations:
```bash
dotnet ef database update --project src/Sila.Infrastructure --startup-project src/Sila.Api
```

4. Run the API:
```bash
cd src/Sila.Api
dotnet run
```

The API will be available at `http://localhost:5165` (or check `launchSettings.json`)

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:3000` (or check `vite.config.ts`)

## 📚 API Endpoints

### Authentication
- `POST /api/Auth/register` - Register new user
- `POST /api/Auth/login` - Login
- `POST /api/Auth/refresh-token` - Refresh access token
- `POST /api/Auth/logout` - Logout
- `POST /api/Auth/verify-email` - Verify email
- `POST /api/Auth/verify-whatsapp` - Verify WhatsApp
- `GET /api/Auth/me` - Get current user

### Users
- `GET /api/Users` - Get all users
- `GET /api/Users/{id}` - Get user by ID
- `POST /api/Users` - Create user
- `PUT /api/Users/{id}` - Update user
- `POST /api/Users/{id}/lock` - Lock user
- `POST /api/Users/{id}/unlock` - Unlock user
- `POST /api/Users/{id}/roles` - Assign role to user

### Roles
- `GET /api/Roles` - Get all roles
- `GET /api/Roles/{id}` - Get role by ID
- `POST /api/Roles` - Create role
- `PUT /api/Roles/{id}` - Update role
- `POST /api/Roles/{id}/permissions` - Assign permission to role

### Setup
- `POST /api/Setup/create-admin` - Create initial admin user (first time setup only)

## 🗄️ Database

The system uses SQL Server with Entity Framework Core Migrations. The database will be automatically seeded with:
- **Roles**: Admin, DepartmentHead, Supervisor, CommitteeMember, Student
- **Permissions**: 50+ permissions organized by category (Academic, Projects, Identity, Notifications)

## 🔐 Default Roles & Permissions

- **Admin**: Full system access
- **DepartmentHead**: Department and projects management
- **Supervisor**: Project supervision and evaluation
- **CommitteeMember**: Project evaluation
- **Student**: Team and project management

## 📝 License

This project is part of a university graduation project.

## 👥 Authors

- Yahya Al-Nuaimi

## 🙏 Acknowledgments

Built with Clean Architecture and DDD principles for educational purposes.

