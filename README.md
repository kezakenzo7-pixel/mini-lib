# Mini Library Management System

A comprehensive library management system with React frontend and Node.js backend.

## Features

### For Librarians/Admins:
- 📊 Dashboard with statistics
- 👥 View all borrowed books with user details
- 📚 Add new books to the library
- ⚠️ Track overdue books
- 📈 Monitor borrowing trends

### For Users:
- 📖 Browse available books
- 📅 Borrow books with due dates
- 📋 View personal borrowing history
- 🔄 Return borrowed books
- 🔐 Secure authentication

## Technology Stack

- **Frontend**: React 18, React Router, Axios
- **Backend**: Node.js, Express.js
- **Database**: SQLite3
- **Authentication**: JWT (JSON Web Tokens)
- **Styling**: Modern CSS with gradients and animations

## Quick Start

### Prerequisites
- Node.js installed on your system

### Installation

1. **Install all dependencies:**
   ```bash
   npm run install-all
   ```

2. **Start the application:**
   ```bash
   npm run dev
   ```

   This will start both backend (port 5000) and frontend (port 3000) simultaneously.

### Manual Setup

If you prefer to start each part separately:

1. **Backend Setup:**
   ```bash
   cd backend
   npm install
   npm run dev
   ```

2. **Frontend Setup:**
   ```bash
   cd frontend
   npm install
   npm start
   ```

## Demo Accounts

### Admin Account:
- **Username**: admin
- **Password**: admin123
- **Access**: Full dashboard and book management

### Regular User:
- Register a new account through the registration page

## Database Schema

The system uses SQLite with three main tables:

1. **Users**: Stores user information (librarians and members)
2. **Books**: Library book inventory
3. **Borrow Records**: Tracks all borrowing transactions

## API Endpoints

### Authentication:
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login

### Books:
- `GET /api/books` - Get all books
- `POST /api/books` - Add new book (admin only)

### Borrowing:
- `POST /api/borrow` - Borrow a book
- `GET /api/borrowed-books` - Get all borrowed books (admin only)
- `GET /api/my-borrowed-books` - Get current user's borrowed books
- `POST /api/return/:borrowId` - Return a book

## Features in Detail

### Librarian Dashboard
- Real-time statistics (total borrowed, currently borrowed, overdue, returned)
- Complete view of all borrowing transactions
- User information for each borrowed book
- Overdue book highlighting
- Add new books to the library

### User Interface
- Clean, modern design with gradient backgrounds
- Responsive layout for all screen sizes
- Intuitive book browsing with availability status
- Easy borrowing with date picker for due dates
- Personal borrowing history with return functionality

### Security
- JWT-based authentication
- Role-based access control (admin/user)
- Password hashing with bcrypt
- Protected routes

## Project Structure

```
mini-lib/
├── backend/
│   ├── server.js          # Main server file
│   ├── package.json        # Backend dependencies
│   └── .env               # Environment variables
├── frontend/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── App.js         # Main App component
│   │   └── index.js       # Entry point
│   ├── public/
│   │   └── index.html     # HTML template
│   └── package.json       # Frontend dependencies
├── package.json            # Root package.json
└── README.md              # This file
```

## Presentation Tips

1. **Start with the admin dashboard** to show the comprehensive view
2. **Demonstrate user registration** to show the user flow
3. **Show book borrowing** with date selection
4. **Display the librarian's ability** to track all borrowed books
5. **Highlight overdue book detection** feature

The system is ready for your presentation! 🎉
