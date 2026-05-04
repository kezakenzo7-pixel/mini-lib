import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Dashboard = () => {
  const [borrowedBooks, setBorrowedBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showAddBook, setShowAddBook] = useState(false);
  const [editingReturnDate, setEditingReturnDate] = useState(null);
  const [returnDates, setReturnDates] = useState({});
  const [newBook, setNewBook] = useState({
    title: '',
    author: '',
    isbn: '',
    genre: '',
    total_copies: 1,
    image_url: ''
  });

  useEffect(() => {
    fetchBorrowedBooks();
  }, []);

  const fetchBorrowedBooks = async () => {
    try {
      const response = await axios.get('/api/borrowed-books');
      setBorrowedBooks(response.data);
    } catch (err) {
      setError('Failed to fetch borrowed books');
    } finally {
      setLoading(false);
    }
  };

  const handleAddBook = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await axios.post('/api/books', newBook);
      setSuccess('Book added successfully!');
      setNewBook({ title: '', author: '', isbn: '', genre: '', total_copies: 1, image_url: '' });
      setShowAddBook(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add book');
    }
  };

  const handleUpdateReturnDate = async (borrowId) => {
    setError('');
    setSuccess('');

    console.log('Updating return date for book:', borrowId, 'with date:', returnDates[borrowId]);

    if (!returnDates[borrowId]) {
      setError('Please select a return date');
      return;
    }

    try {
      await axios.put(`/api/borrowed-books/${borrowId}/return-date`, {
        return_date: returnDates[borrowId]
      });
      setSuccess('Return date updated successfully!');
      setReturnDates(prev => ({ ...prev, [borrowId]: '' }));
      setEditingReturnDate(null);
      fetchBorrowedBooks();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update return date');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not returned yet';
    return new Date(dateString).toLocaleDateString();
  };

  const isOverdue = (dueDate) => {
    return new Date(dueDate) < new Date();
  };

  const getStats = () => {
    const totalBorrowed = borrowedBooks.length;
    const overdue = borrowedBooks.filter(book => 
      book.status === 'borrowed' && isOverdue(book.due_date)
    ).length;
    const currentlyBorrowed = borrowedBooks.filter(book => book.status === 'borrowed').length;
    const returned = borrowedBooks.filter(book => book.status === 'returned').length;

    return { totalBorrowed, overdue, currentlyBorrowed, returned };
  };

  const stats = getStats();

  if (loading) {
    return <div className="text-center">Loading dashboard...</div>;
  }

  return (
    <div>
      <h2 style={{ marginBottom: '30px', color: 'white' }}>📊 Librarian Dashboard</h2>
      
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}
      
      {/* Statistics Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        <div className="card text-center">
          <h3 style={{ color: '#667eea', fontSize: '32px', margin: '0' }}>{stats.totalBorrowed}</h3>
          <p style={{ color: '#666', margin: '5px 0 0 0' }}>Total Borrowed</p>
        </div>
        <div className="card text-center">
          <h3 style={{ color: '#28a745', fontSize: '32px', margin: '0' }}>{stats.currentlyBorrowed}</h3>
          <p style={{ color: '#666', margin: '5px 0 0 0' }}>Currently Borrowed</p>
        </div>
        <div className="card text-center">
          <h3 style={{ color: '#dc3545', fontSize: '32px', margin: '0' }}>{stats.overdue}</h3>
          <p style={{ color: '#666', margin: '5px 0 0 0' }}>Overdue Books</p>
        </div>
        <div className="card text-center">
          <h3 style={{ color: '#6c757d', fontSize: '32px', margin: '0' }}>{stats.returned}</h3>
          <p style={{ color: '#666', margin: '5px 0 0 0' }}>Returned</p>
        </div>
      </div>

      {/* Add New Book Button */}
      <div style={{ marginBottom: '30px' }}>
        <button 
          className="btn btn-primary"
          onClick={() => setShowAddBook(!showAddBook)}
        >
          {showAddBook ? 'Cancel' : '+ Add New Book'}
        </button>
      </div>

      {/* Add Book Form */}
      {showAddBook && (
        <div className="card" style={{ marginBottom: '30px' }}>
          <h3 style={{ marginBottom: '20px', color: '#333' }}>Add New Book</h3>
          <form onSubmit={handleAddBook}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div className="form-group">
                <label>Title *</label>
                <input
                  type="text"
                  value={newBook.title}
                  onChange={(e) => setNewBook({ ...newBook, title: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Author *</label>
                <input
                  type="text"
                  value={newBook.author}
                  onChange={(e) => setNewBook({ ...newBook, author: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>ISBN</label>
                <input
                  type="text"
                  value={newBook.isbn}
                  onChange={(e) => setNewBook({ ...newBook, isbn: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Genre</label>
                <input
                  type="text"
                  value={newBook.genre}
                  onChange={(e) => setNewBook({ ...newBook, genre: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Total Copies</label>
                <input
                  type="number"
                  min="1"
                  value={newBook.total_copies}
                  onChange={(e) => setNewBook({ ...newBook, total_copies: parseInt(e.target.value) })}
                />
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>Cover Image URL</label>
                <input
                  type="url"
                  placeholder="https://example.com/book-cover.jpg"
                  value={newBook.image_url}
                  onChange={(e) => setNewBook({ ...newBook, image_url: e.target.value })}
                />
                <small style={{ color: '#666', display: 'block', marginTop: '5px' }}>
                  Leave blank for default book cover
                </small>
              </div>
            </div>
            <button type="submit" className="btn btn-primary" style={{ marginTop: '20px' }}>
              Add Book
            </button>
          </form>
        </div>
      )}
      
      {/* Borrowed Books Table */}
      <div className="card">
        <h3 style={{ marginBottom: '20px', color: '#333' }}>All Borrowed Books</h3>
        
        {borrowedBooks.length > 0 ? (
          <table className="table">
            <thead>
              <tr>
                <th>Cover</th>
                <th>Book Title</th>
                <th>Author</th>
                <th>User</th>
                <th>Email</th>
                <th>Borrow Date</th>
                <th>Due Date</th>
                <th>Return Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {borrowedBooks.map((book) => (
                <tr key={book.id} style={{
                  backgroundColor: book.status === 'borrowed' && isOverdue(book.due_date) ? '#fff5f5' : 'inherit'
                }}>
                  <td>
                    <img 
                      src={book.image_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&h=90&fit=crop'} 
                      alt={book.title}
                      style={{ 
                        width: '60px', 
                        height: '90px', 
                        objectFit: 'cover',
                        borderRadius: '4px',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                      }}
                      onError={(e) => {
                        e.target.src = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&h=90&fit=crop';
                      }}
                    />
                  </td>
                  <td>{book.title}</td>
                  <td>{book.author}</td>
                  <td>{book.username}</td>
                  <td>{book.email}</td>
                  <td>{formatDate(book.borrow_date)}</td>
                  <td style={{ 
                    color: isOverdue(book.due_date) && book.status === 'borrowed' ? '#dc3545' : 'inherit',
                    fontWeight: isOverdue(book.due_date) && book.status === 'borrowed' ? 'bold' : 'normal'
                  }}>
                    {formatDate(book.due_date)}
                    {isOverdue(book.due_date) && book.status === 'borrowed' && ' ⚠️'}
                  </td>
                  <td>
                    {editingReturnDate === book.id ? (
                      <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                        <input
                          type="date"
                          value={returnDates[book.id] || ''}
                          onChange={(e) => {
                            console.log('Date changed for book:', book.id, 'new value:', e.target.value);
                            setReturnDates(prev => ({ ...prev, [book.id]: e.target.value }));
                          }}
                          style={{ padding: '4px', fontSize: '12px' }}
                        />
                        <button
                          className="btn btn-success btn-sm"
                          onClick={() => handleUpdateReturnDate(book.id)}
                          style={{ padding: '4px 8px', fontSize: '11px' }}
                        >
                          Save
                        </button>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => {
                            setEditingReturnDate(null);
                            setReturnDates(prev => ({ ...prev, [book.id]: '' }));
                          }}
                          style={{ padding: '4px 8px', fontSize: '11px' }}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                        <span>{formatDate(book.return_date)}</span>
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => {
                            console.log('Editing return date for book:', book.id, 'current date:', book.return_date);
                            setEditingReturnDate(book.id);
                            setReturnDates(prev => ({ ...prev, [book.id]: book.return_date || '' }));
                          }}
                          style={{ padding: '4px 8px', fontSize: '11px' }}
                        >
                          Edit
                        </button>
                      </div>
                    )}
                  </td>
                  <td>
                    <span style={{
                      padding: '4px 8px',
                      borderRadius: '4px',
                      fontSize: '12px',
                      fontWeight: 'bold',
                      background: book.status === 'returned' ? '#d4edda' : 
                                isOverdue(book.due_date) ? '#f8d7da' : '#fff3cd',
                      color: book.status === 'returned' ? '#155724' : 
                             isOverdue(book.due_date) ? '#721c24' : '#856404'
                    }}>
                      {book.status === 'returned' ? 'RETURNED' : 
                       isOverdue(book.due_date) ? 'OVERDUE' : 'BORROWED'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p style={{ textAlign: 'center', color: '#666' }}>No books have been borrowed yet.</p>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
