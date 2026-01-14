# Cihan WorkHub

An all-in-one internal collaboration and campaign management platform designed for media, social media, and communications teams. It centralizes task management, internal communication, and campaign tracking into one system.

## Features

### Dashboard
- Campaign overview and statistics
- Quick access to recent projects
- Notifications and reminders
- Task completion metrics

### Projects & Campaigns
- Board view per client/campaign
- Project status tracking (Active, Completed, On Hold, Cancelled)
- Payment status (Pending, Mobilization, Balance, Paid)
- Delivery status (Not Started, Ongoing, Delivered)
- Kanban-style task management with drag-and-drop
- Task cards with assignments, deadlines, attachments, and labels
- Activity logs for audit trail

### Task Management
- Four task statuses: To Do, In Progress, Review, Completed
- Priority levels: Low, Medium, High, Urgent
- Labels: Design, Content, Social Media, Video, Analytics, Other
- Comments and attachments support
- Due date tracking

### Internal Communication
- Project and client channels
- General team channels
- Direct messaging
- Real-time messaging with Socket.io
- Mentions and notifications
- File sharing

### Calendar
- Event types: Deadline, Meeting, Milestone, Reminder, Post Schedule
- Content calendar view
- Post scheduling and deadline management

### Reports & Analytics
- Campaign progress reports
- Team performance metrics
- Task completion statistics
- Export to CSV

### Settings
- User profile management
- Notification preferences
- Security settings (password change)
- Team management (Admin only)
- Role-based access control

## User Roles & Permissions

- **Admin** - Full access to all features including user management
- **Manager** - Create boards, assign tasks, view reports, manage projects
- **Member** - Update tasks, communicate, upload files

## Tech Stack

### Frontend
- React 18 with TypeScript
- Vite for build tooling
- TailwindCSS for styling
- React Query for data fetching
- Zustand for state management
- React Router for navigation
- React Beautiful DnD for drag-and-drop
- Socket.io Client for real-time features

### Backend
- Node.js with Express
- TypeScript
- Prisma ORM
- PostgreSQL database
- Socket.io for real-time communication
- JWT for authentication
- bcryptjs for password hashing

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL database

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd cihan-operations-app
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
# Copy the example env file
cp backend/.env.example backend/.env

# Update the DATABASE_URL with your PostgreSQL connection string
```

4. Set up the database:
```bash
cd backend
npx prisma db push
npx prisma generate
npm run db:seed
```

5. Start the development servers:
```bash
# From the root directory
npm run dev
```

The frontend will be available at http://localhost:3000
The backend API will be available at http://localhost:5000

### Demo Accounts

After seeding the database, you can log in with these accounts:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@cihan.com | admin123 |
| Manager | manager@cihan.com | manager123 |
| Member | member@cihan.com | member123 |

## Project Structure

```
cihan-operations-app/
├── frontend/                 # React frontend application
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # Page components
│   │   ├── services/        # API service functions
│   │   ├── stores/          # Zustand state stores
│   │   ├── types/           # TypeScript type definitions
│   │   └── utils/           # Utility functions
│   └── ...
├── backend/                  # Express backend API
│   ├── src/
│   │   ├── controllers/     # Route controllers
│   │   ├── middleware/      # Express middleware
│   │   ├── routes/          # API route definitions
│   │   ├── services/        # Business logic services
│   │   └── types/           # TypeScript type definitions
│   └── prisma/              # Prisma schema and migrations
├── shared/                   # Shared types between frontend and backend
│   └── types/
└── package.json             # Root package.json for workspaces
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user
- `PATCH /api/auth/profile` - Update profile
- `POST /api/auth/change-password` - Change password

### Users
- `GET /api/users` - List users
- `GET /api/users/:id` - Get user by ID
- `PATCH /api/users/:id` - Update user
- `PATCH /api/users/:id/role` - Update user role
- `DELETE /api/users/:id` - Delete user
- `POST /api/users/invite` - Invite user

### Projects
- `GET /api/projects` - List projects
- `GET /api/projects/:id` - Get project
- `POST /api/projects` - Create project
- `PATCH /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project
- `GET /api/projects/:id/tasks` - Get project tasks
- `POST /api/projects/:id/tasks/reorder` - Reorder tasks
- `GET /api/projects/:id/activities` - Get activity log

### Tasks
- `GET /api/tasks/:id` - Get task
- `POST /api/tasks` - Create task
- `PATCH /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task
- `POST /api/tasks/:id/comments` - Add comment

### Channels & Messages
- `GET /api/channels` - List channels
- `GET /api/channels/:id` - Get channel
- `POST /api/channels` - Create channel
- `PATCH /api/channels/:id` - Update channel
- `DELETE /api/channels/:id` - Delete channel
- `GET /api/channels/:id/messages` - Get messages
- `POST /api/channels/:id/messages` - Send message
- `POST /api/channels/dm` - Get or create DM

### Events
- `GET /api/events` - List events
- `GET /api/events/:id` - Get event
- `POST /api/events` - Create event
- `PATCH /api/events/:id` - Update event
- `DELETE /api/events/:id` - Delete event

### Reports
- `GET /api/reports/dashboard` - Dashboard stats
- `GET /api/reports/campaigns` - Campaign reports
- `GET /api/reports/team-performance` - Team performance
- `GET /api/reports/export/:type` - Export report

### Notifications
- `GET /api/notifications` - List notifications
- `PATCH /api/notifications/:id/read` - Mark as read
- `POST /api/notifications/read-all` - Mark all as read
- `DELETE /api/notifications/:id` - Delete notification

## License

Private - All rights reserved
