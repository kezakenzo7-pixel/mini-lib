import React, { useState, useEffect } from 'react';
import axios from 'axios';

const BookList = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [returnDates, setReturnDates] = useState({});
  const [user, setUser] = useState(null);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    try {
      const response = await axios.get('/api/books');
      setBooks(response.data);
    } catch (err) {
      setError('Failed to fetch books');
    } finally {
      setLoading(false);
    }
  };

  const handleBorrow = async (e, bookId) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!returnDates[bookId]) {
      setError('Please select a return date');
      return;
    }

    try {
      await axios.post('/api/borrow', { bookId, due_date: returnDates[bookId] });
      setSuccess('Book borrowed successfully!');
      setReturnDates(prev => ({ ...prev, [bookId]: '' }));
      fetchBooks(); // Refresh books to update available copies
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to borrow book');
    }
  };

  const getMinDueDate = () => {
    const today = new Date();
    today.setDate(today.getDate() + 1);
    return today.toISOString().split('T')[0];
  };

  if (loading) {
    return <div className="text-center">Loading books...</div>;
  }

  return (
    <div>
      <h2 style={{ marginBottom: '30px', color: 'white' }}>📚 Available Books</h2>
      
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}
      
      <div className="grid">
        {books.map((book) => (
          <div key={book.id} className="card">
            <div style={{ marginBottom: '15px', textAlign: 'center' }}>
              <img 
                src={book.image_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=450&fit=crop'} 
                alt={book.title}
                style={{ 
                  width: '100%', 
                  height: '200px', 
                  objectFit: 'cover',
                  borderRadius: '8px',
                  boxShadow: '0 4px 8px rgba(0,0,0,0.1)'
                }}
                onError={(e) => {
                  e.target.src = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=450&fit=crop';
                }}
              />
            </div>
            <h3 style={{ color: '#333', marginBottom: '10px' }}>{book.title}</h3>
            <p style={{ color: '#666', marginBottom: '8px' }}><strong>Author:</strong> {book.author}</p>
            {book.isbn && <p style={{ color: '#666', marginBottom: '8px' }}><strong>ISBN:</strong> {book.isbn}</p>}
            {book.genre && <p style={{ color: '#666', marginBottom: '8px' }}><strong>Genre:</strong> {book.genre}</p>}
            <p style={{ 
              color: book.available_copies > 0 ? '#28a745' : '#dc3545',
              fontWeight: 'bold',
              marginBottom: '15px'
            }}>
              Available: {book.available_copies} / {book.total_copies}
            </p>
            
            {user && user.role === 'admin' ? (
              <div className="text-center" style={{ padding: '10px' }}>
                <p style={{ color: '#666', fontSize: '14px', margin: '0' }}>
                  Admin users cannot borrow books
                </p>
              </div>
            ) : book.available_copies > 0 ? (
              <form onSubmit={(e) => handleBorrow(e, book.id)}>
                <div className="form-group">
                  <label>Return Date:</label>
                  <input
                    type="date"
                    min={getMinDueDate()}
                    value={returnDates[book.id] || ''}
                    onChange={(e) => setReturnDates(prev => ({ ...prev, [book.id]: e.target.value }))}
                    required
                  />
                </div>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                  disabled={!returnDates[book.id]}
                >
                  Borrow Book
                </button>
              </form>
            ) : (
              <button className="btn btn-secondary" style={{ width: '100%' }} disabled>
                Not Available
              </button>
            )}
          </div>
        ))}
      </div>
      
      {books.length === 0 && (
        <div className="card text-center">
          <p style={{ color: '#666' }}>No books available in the library.</p>
        </div>
      )}
    </div>
  );
};

export default BookList;
