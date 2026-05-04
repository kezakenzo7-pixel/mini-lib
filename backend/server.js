const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true
}));
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path} - ${new Date().toISOString()}`);
  console.log('Headers:', req.headers);
  console.log('Body:', req.body);
  next();
});

// Database connection
const db = new sqlite3.Database(process.env.DB_PATH || './library.db', (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database');
    initializeDatabase();
  }
});

// Initialize database tables
function initializeDatabase() {
  // Users table
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Books table
  db.run(`CREATE TABLE IF NOT EXISTS books (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    author TEXT NOT NULL,
    isbn TEXT UNIQUE,
    genre TEXT,
    total_copies INTEGER DEFAULT 1,
    available_copies INTEGER DEFAULT 1,
    image_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Borrow records table
  db.run(`CREATE TABLE IF NOT EXISTS borrow_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    book_id INTEGER NOT NULL,
    borrow_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    due_date DATETIME NOT NULL,
    return_date DATETIME,
    status TEXT DEFAULT 'borrowed',
    FOREIGN KEY (user_id) REFERENCES users (id),
    FOREIGN KEY (book_id) REFERENCES books (id)
  )`);

  // Insert sample data
  insertSampleData();
}

// Insert sample data
function insertSampleData() {
  // Check if admin user exists
  db.get('SELECT * FROM users WHERE username = ?', ['admin'], (err, row) => {
    if (!row) {
      const hashedPassword = bcrypt.hashSync('admin123', 10);
      db.run('INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
        ['admin', 'admin@library.com', hashedPassword, 'admin']);
    }
  });

  // Check if sample books exist
  db.get('SELECT COUNT(*) as count FROM books', (err, row) => {
    if (err || !row || row.count === 0) {
      const sampleBooks = [
        ['The Great Gatsby', 'F. Scott Fitzgerald', '978-0-7432-7356-5', 'Classic', 3, 3, 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=300&h=450&fit=crop'],
        ['To Kill a Mockingbird', 'Harper Lee', '978-0-06-112008-4', 'Fiction', 2, 2, 'https://images.unsplash.com/photo-154300258833fa-601b1601c7ea?w=300&h=450&fit=crop'],
        ['1984', 'George Orwell', '978-0-452-28423-4', 'Dystopian', 4, 4, 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=450&fit=crop'],
        ['Pride and Prejudice', 'Jane Austen', '978-0-14-143951-8', 'Romance', 2, 2, 'https://images.unsplash.com/photo-1576870543311-6ce3f0a5b5b7?w=300&h=450&fit=crop'],
        ['The Catcher in the Rye', 'J.D. Salinger', '978-0-316-76948-0', 'Fiction', 3, 3, 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=300&h=450&fit=crop']
      ];

      sampleBooks.forEach(book => {
        db.run('INSERT INTO books (title, author, isbn, genre, total_copies, available_copies, image_url) VALUES (?, ?, ?, ?, ?, ?, ?)', book);
      });
    }
  });
}

// JWT Middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid token' });
    }
    req.user = user;
    next();
  });
}

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
  const { username, email, password, role = 'user' } = req.body;

  console.log('Registration attempt:', { username, email, role });

  if (!username || !email || !password) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  try {
    const hashedPassword = bcrypt.hashSync(password, 10);
    console.log('Password hashed, attempting to insert user');
    
    db.run('INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
      [username, email, hashedPassword, role], function(err) {
      if (err) {
        console.error('Database error during registration:', err);
        if (err.message.includes('UNIQUE constraint failed')) {
          console.log('Unique constraint violation');
          return res.status(400).json({ message: 'Username or email already exists' });
        }
        console.log('Other database error:', err.message);
        return res.status(500).json({ message: 'Registration failed', error: err.message });
      }
      console.log('User registered successfully with ID:', this.lastID);
      res.status(201).json({ message: 'User registered successfully', userId: this.lastID });
    });
  } catch (error) {
    console.error('Server error during registration:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required' });
  }

  db.get('SELECT * FROM users WHERE username = ?', [username], (err, user) => {
    if (err || !user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isPasswordValid = bcrypt.compareSync(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });
  });
});

// Book Routes
app.get('/api/books', (req, res) => {
  db.all('SELECT * FROM books ORDER BY title', (err, books) => {
    if (err) {
      return res.status(500).json({ message: 'Error fetching books' });
    }
    res.json(books);
  });
});

app.post('/api/books', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }

  const { title, author, isbn, genre, total_copies = 1, image_url } = req.body;

  if (!title || !author) {
    return res.status(400).json({ message: 'Title and author are required' });
  }

  db.run('INSERT INTO books (title, author, isbn, genre, total_copies, available_copies, image_url) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [title, author, isbn, genre, total_copies, total_copies, image_url], function(err) {
    if (err) {
      if (err.message.includes('UNIQUE constraint failed')) {
        return res.status(400).json({ message: 'ISBN already exists' });
      }
      return res.status(500).json({ message: 'Error adding book' });
    }
    res.status(201).json({ message: 'Book added successfully', bookId: this.lastID });
  });
});

// Delete book route
app.delete('/api/books/:id', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }

  const bookId = req.params.id;

  // Check if book has any active borrow records
  db.get('SELECT COUNT(*) as count FROM borrow_records WHERE book_id = ? AND status = "borrowed"', [bookId], (err, result) => {
    if (err) {
      return res.status(500).json({ message: 'Error checking borrow records' });
    }

    if (result.count > 0) {
      return res.status(400).json({ message: 'Cannot delete book with active borrow records' });
    }

    // Delete the book
    db.run('DELETE FROM books WHERE id = ?', [bookId], function(err) {
      if (err) {
        return res.status(500).json({ message: 'Error deleting book' });
      }

      if (this.changes === 0) {
        return res.status(404).json({ message: 'Book not found' });
      }

      res.json({ message: 'Book deleted successfully' });
    });
  });
});

// Borrow Routes
app.post('/api/borrow', authenticateToken, (req, res) => {
  const { bookId, due_date } = req.body;

  if (!bookId || !due_date) {
    return res.status(400).json({ message: 'Book ID and due date are required' });
  }

  // Check if book is available
  db.get('SELECT available_copies FROM books WHERE id = ?', [bookId], (err, book) => {
    if (err || !book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    if (book.available_copies <= 0) {
      return res.status(400).json({ message: 'Book is not available' });
    }

    // Create borrow record
    db.run('INSERT INTO borrow_records (user_id, book_id, due_date) VALUES (?, ?, ?)',
      [req.user.id, bookId, due_date], function(err) {
      if (err) {
        return res.status(500).json({ message: 'Error borrowing book' });
      }

      // Update available copies
      db.run('UPDATE books SET available_copies = available_copies - 1 WHERE id = ?', [bookId]);

      res.status(201).json({ message: 'Book borrowed successfully', borrowId: this.lastID });
    });
  });
});

app.get('/api/borrowed-books', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }

  const query = `
    SELECT br.id, br.borrow_date, br.due_date, br.return_date, br.status,
           u.username, u.email,
           b.title, b.author, b.isbn
    FROM borrow_records br
    JOIN users u ON br.user_id = u.id
    JOIN books b ON br.book_id = b.id
    ORDER BY br.borrow_date DESC
  `;

  db.all(query, (err, records) => {
    if (err) {
      return res.status(500).json({ message: 'Error fetching borrowed books' });
    }
    res.json(records);
  });
});

app.get('/api/my-borrowed-books', authenticateToken, (req, res) => {
  const query = `
    SELECT br.id, br.borrow_date, br.due_date, br.return_date, br.status,
           b.title, b.author, b.isbn
    FROM borrow_records br
    JOIN books b ON br.book_id = b.id
    WHERE br.user_id = ?
    ORDER BY br.borrow_date DESC
  `;

  db.all(query, [req.user.id], (err, records) => {
    if (err) {
      return res.status(500).json({ message: 'Error fetching borrowed books' });
    }
    res.json(records);
  });
});

app.post('/api/return/:borrowId', authenticateToken, (req, res) => {
  const borrowId = req.params.borrowId;

  // Get borrow record
  db.get('SELECT * FROM borrow_records WHERE id = ? AND status = "borrowed"', [borrowId], (err, record) => {
    if (err || !record) {
      return res.status(404).json({ message: 'Borrow record not found or already returned' });
    }

    // Update borrow record
    db.run('UPDATE borrow_records SET status = "returned", return_date = CURRENT_TIMESTAMP WHERE id = ?', [borrowId]);

    // Update available copies
    db.run('UPDATE books SET available_copies = available_copies + 1 WHERE id = ?', [record.book_id]);

    res.json({ message: 'Book returned successfully' });
  });
});

// Admin update return date endpoint
app.put('/api/borrowed-books/:borrowId/return-date', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }

  const borrowId = req.params.borrowId;
  const { return_date } = req.body;

  if (!return_date) {
    return res.status(400).json({ message: 'Return date is required' });
  }

  // Check if borrow record exists
  db.get('SELECT * FROM borrow_records WHERE id = ?', [borrowId], (err, record) => {
    if (err || !record) {
      return res.status(404).json({ message: 'Borrow record not found' });
    }

    // Update return date
    db.run('UPDATE borrow_records SET return_date = ? WHERE id = ?', [return_date, borrowId], function(err) {
      if (err) {
        return res.status(500).json({ message: 'Error updating return date' });
      }

      res.json({ message: 'Return date updated successfully' });
    });
  });
});

// Reports endpoints
app.get('/api/reports/borrowed-books', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }

  let query = `
    SELECT br.id, br.borrow_date, br.due_date, br.return_date, br.status,
           u.username, u.email,
           b.title, b.author, b.isbn
    FROM borrow_records br
    JOIN users u ON br.user_id = u.id
    JOIN books b ON br.book_id = b.id
  `;
  
  const params = [];
  
  if (req.query.startDate && req.query.endDate) {
    query += ' WHERE br.borrow_date BETWEEN ? AND ?';
    params.push(req.query.startDate, req.query.endDate);
  }
  
  query += ' ORDER BY br.borrow_date DESC';

  db.all(query, params, (err, records) => {
    if (err) {
      return res.status(500).json({ message: 'Error fetching borrowed books report' });
    }
    res.json(records);
  });
});

app.get('/api/reports/overdue-books', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }

  let query = `
    SELECT br.id, br.borrow_date, br.due_date,
           u.username,
           b.title, b.author,
           (julianday('now') - julianday(br.due_date)) as days_overdue
    FROM borrow_records br
    JOIN users u ON br.user_id = u.id
    JOIN books b ON br.book_id = b.id
    WHERE br.status = 'borrowed' AND br.due_date < date('now')
  `;
  
  const params = [];
  
  if (req.query.startDate && req.query.endDate) {
    query += ' AND br.borrow_date BETWEEN ? AND ?';
    params.push(req.query.startDate, req.query.endDate);
  }
  
  query += ' ORDER BY days_overdue DESC';

  db.all(query, params, (err, records) => {
    if (err) {
      return res.status(500).json({ message: 'Error fetching overdue books report' });
    }
    res.json(records);
  });
});

app.get('/api/reports/user-activity', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }

  let query = `
    SELECT 
      u.id, u.username, u.email,
      COUNT(CASE WHEN br.status IS NOT NULL THEN 1 END) as total_borrowed,
      COUNT(CASE WHEN br.status = 'returned' THEN 1 END) as total_returned,
      COUNT(CASE WHEN br.status = 'borrowed' THEN 1 END) as currently_borrowed
    FROM users u
    LEFT JOIN borrow_records br ON u.id = br.user_id
    WHERE u.role = 'user'
  `;
  
  const params = [];
  
  if (req.query.startDate && req.query.endDate) {
    query += ' AND (br.borrow_date IS NULL OR br.borrow_date BETWEEN ? AND ?)';
    params.push(req.query.startDate, req.query.endDate);
  }
  
  query += ' GROUP BY u.id, u.username, u.email ORDER BY total_borrowed DESC';

  db.all(query, params, (err, records) => {
    if (err) {
      return res.status(500).json({ message: 'Error fetching user activity report' });
    }
    res.json(records);
  });
});

app.get('/api/reports/popular-books', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }

  let query = `
    SELECT 
      b.id, b.title, b.author, b.available_copies, b.total_copies,
      COUNT(br.id) as times_borrowed
    FROM books b
    LEFT JOIN borrow_records br ON b.id = br.book_id
  `;
  
  const params = [];
  
  if (req.query.startDate && req.query.endDate) {
    query += ' LEFT JOIN borrow_records br_filtered ON b.id = br_filtered.book_id AND br_filtered.borrow_date BETWEEN ? AND ?';
    params.push(req.query.startDate, req.query.endDate);
    query += ' GROUP BY b.id, b.title, b.author, b.available_copies, b.total_copies';
    query += ' ORDER BY COUNT(br_filtered.id) DESC';
  } else {
    query += ' GROUP BY b.id, b.title, b.author, b.available_copies, b.total_copies';
    query += ' ORDER BY COUNT(br.id) DESC';
  }

  db.all(query, params, (err, records) => {
    if (err) {
      return res.status(500).json({ message: 'Error fetching popular books report' });
    }
    res.json(records);
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
