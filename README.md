# Campus Sports Booking System (CamSlotAI)

A full-stack web application for managing sports facility bookings at educational institutions. Built with React, Node.js, Express, and MongoDB.

## Features

### For Students
- 🏀 Browse and book sports facility slots
- 📅 View available slots with date/time selection
- 📋 Manage personal bookings (view, cancel)
- 🔐 Google OAuth login (restricted to @bitsathy.ac.in domain)

### For Admins
- 📊 Dashboard with booking statistics
- 🏟️ Manage sports and venues
- ⏰ Create and manage time slots (single or bulk)
- 📖 View and manage all bookings

## Tech Stack

### Frontend
- React 18 with TypeScript
- Vite for build tooling
- Tailwind CSS for styling
- Zustand for state management
- React Router v6 for routing
- Axios for API calls
- react-hot-toast for notifications
- lucide-react for icons
- date-fns for date formatting

### Backend
- Node.js with Express.js
- MongoDB with Mongoose ODM
- JWT for authentication
- Google Auth Library for OAuth verification

## Project Structure

```
CamSlotAI-VS/
├── backend/
│   ├── config/
│   │   ├── db.js           # MongoDB connection
│   │   └── seed.js         # Database seeding script
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── bookingController.js
│   │   ├── slotController.js
│   │   ├── sportController.js
│   │   └── venueController.js
│   ├── middleware/
│   │   └── auth.js         # JWT authentication
│   ├── models/
│   │   ├── Booking.js
│   │   ├── Slot.js
│   │   ├── Sport.js
│   │   ├── User.js
│   │   └── Venue.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── bookingRoutes.js
│   │   ├── slotRoutes.js
│   │   ├── sportRoutes.js
│   │   └── venueRoutes.js
│   ├── .env                # Environment variables
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── layouts/
│   │   │   ├── AdminLayout.tsx
│   │   │   └── StudentLayout.tsx
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   │   ├── Bookings.tsx
│   │   │   │   ├── Dashboard.tsx
│   │   │   │   ├── ManageSports.tsx
│   │   │   │   ├── ManageVenues.tsx
│   │   │   │   └── SlotManagement.tsx
│   │   │   ├── student/
│   │   │   │   ├── BookSlot.tsx
│   │   │   │   ├── Dashboard.tsx
│   │   │   │   └── MyBookings.tsx
│   │   │   └── Login.tsx
│   │   ├── services/
│   │   │   ├── api.ts
│   │   │   ├── authService.ts
│   │   │   ├── bookingService.ts
│   │   │   ├── slotService.ts
│   │   │   ├── sportService.ts
│   │   │   └── venueService.ts
│   │   ├── stores/
│   │   │   ├── authStore.ts
│   │   │   ├── bookingsStore.ts
│   │   │   ├── slotsStore.ts
│   │   │   ├── sportsStore.ts
│   │   │   └── venuesStore.ts
│   │   ├── types/
│   │   │   └── index.ts
│   │   ├── App.tsx
│   │   ├── index.css
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   └── vite.config.ts
└── README.md
```

## Prerequisites

- Node.js 18+ installed
- MongoDB running locally or MongoDB Atlas connection
- Google Cloud Console project with OAuth 2.0 credentials

## Setup Instructions

### 1. Clone & Install Dependencies

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Environment Variables

Edit `backend/.env` with your credentials:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/campus-sports-booking
JWT_SECRET=your-super-secret-jwt-key
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

### 3. Setup Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Navigate to **APIs & Services > Credentials**
4. Create **OAuth 2.0 Client ID**:
   - Application type: Web application
   - Authorized JavaScript origins: `http://localhost:5173`
   - Authorized redirect URIs: `http://localhost:5173`
5. Copy the Client ID to both:
   - `backend/.env` as `GOOGLE_CLIENT_ID`
   - `frontend/src/main.tsx` in the `<GoogleOAuthProvider>` component

### 4. Seed the Database

```bash
cd backend
node config/seed.js
```

This creates:
- 13 sports venues
- 16 sports with venue assignments
- 7 days of time slots (Morning: 6-9 AM, Evening: 4-8 PM)

### 5. Start Development Servers

```bash
# Terminal 1: Start backend
cd backend
npm run dev

# Terminal 2: Start frontend
cd frontend
npm run dev
```

- Backend runs at: `http://localhost:5000`
- Frontend runs at: `http://localhost:5173`

## Default Time Slots

The system generates slots for the following times:
- **Morning**: 6:00-7:00, 7:00-8:00, 8:00-9:00 AM
- **Evening**: 4:00-5:00, 5:00-6:00, 6:00-7:00, 7:00-8:00 PM

## API Endpoints

### Authentication
- `POST /api/auth/google` - Google OAuth login

### Sports
- `GET /api/sports` - Get all sports
- `POST /api/sports` - Create sport (Admin)
- `PUT /api/sports/:id` - Update sport (Admin)
- `DELETE /api/sports/:id` - Delete sport (Admin)

### Venues
- `GET /api/venues` - Get all venues
- `POST /api/venues` - Create venue (Admin)
- `PUT /api/venues/:id` - Update venue (Admin)
- `DELETE /api/venues/:id` - Delete venue (Admin)

### Slots
- `GET /api/slots` - Get all slots (with filters)
- `GET /api/slots/available` - Get available slots
- `POST /api/slots` - Create slot (Admin)
- `POST /api/slots/bulk` - Create bulk slots (Admin)
- `PUT /api/slots/:id` - Update slot (Admin)
- `DELETE /api/slots/:id` - Delete slot (Admin)

### Bookings
- `GET /api/bookings` - Get all bookings (Admin)
- `GET /api/bookings/my` - Get user's bookings
- `POST /api/bookings` - Create booking
- `PATCH /api/bookings/:id/cancel` - Cancel booking

## Role-Based Access

| Feature | Student | Admin |
|---------|---------|-------|
| View available slots | ✅ | ✅ |
| Book slots | ✅ | ❌ |
| Cancel own bookings | ✅ | ❌ |
| Manage sports | ❌ | ✅ |
| Manage venues | ❌ | ✅ |
| Create/manage slots | ❌ | ✅ |
| View all bookings | ❌ | ✅ |
| Cancel any booking | ❌ | ✅ |

## Authentication Rules

- **Students**: Must use `@bitsathy.ac.in` email domain
- **Admins**: Cannot use `@bitsathy.ac.in` email domain (use personal Gmail)

## License

MIT
