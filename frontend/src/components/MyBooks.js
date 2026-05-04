import React, { useState, useEffect } from 'react';
import axios from 'axios';

const MyBooks = () => {
  const [borrowedBooks, setBorrowedBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchMyBooks();
  }, []);

  const fetchMyBooks = async () => {
    try {
      const response = await axios.get('/api/my-borrowed-books');
      setBorrowedBooks(response.data);
    } catch (err) {
      setError('Failed to fetch borrowed books');
    } finally {
      setLoading(false);
    }
  };

  const handleReturn = async (borrowId) => {
    setError('');
    setSuccess('');

    try {
      await axios.post(`/api/return/${borrowId}`);
      setSuccess('Book returned successfully!');
      fetchMyBooks(); // Refresh the list
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to return book');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not returned yet';
    return new Date(dateString).toLocaleDateString();
  };

  const isOverdue = (dueDate) => {
    return new Date(dueDate) < new Date();
  };

  if (loading) {
    return <div className="text-center">Loading your books...</div>;
  }

  return (
    <div>
      <h2 style={{ marginBottom: '30px', color: 'white' }}>📖 My Borrowed Books</h2>
      
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}
      
      {borrowedBooks.length > 0 ? (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Cover</th>
                <th>Book Title</th>
                <th>Author</th>
                <th>Borrow Date</th>
                <th>Due Date</th>
                <th>Return Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {borrowedBooks.map((book) => (
                <tr key={book.id}>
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
                  <td>{formatDate(book.borrow_date)}</td>
                  <td style={{ 
                    color: isOverdue(book.due_date) && book.status === 'borrowed' ? '#dc3545' : 'inherit',
                    fontWeight: isOverdue(book.due_date) && book.status === 'borrowed' ? 'bold' : 'normal'
                  }}>
                    {formatDate(book.due_date)}
                    {isOverdue(book.due_date) && book.status === 'borrowed' && ' (OVERDUE)'}
                  </td>
                  <td>{formatDate(book.return_date)}</td>
                  <td>
                    <span style={{
                      padding: '4px 8px',
                      borderRadius: '4px',
                      fontSize: '12px',
                      fontWeight: 'bold',
                      background: book.status === 'returned' ? '#d4edda' : '#fff3cd',
                      color: book.status === 'returned' ? '#155724' : '#856404'
                    }}>
                      {book.status.toUpperCase()}
                    </span>
                  </td>
                  <td>
                    {book.status === 'borrowed' && (
                      <button 
                        className="btn btn-success btn-sm"
                        onClick={() => handleReturn(book.id)}
                      >
                        Return Book
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="card text-center">
          <h3 style={{ color: '#666', marginBottom: '15px' }}>No Borrowed Books</h3>
          <p style={{ color: '#999' }}>You haven't borrowed any books yet. Browse the collection and borrow your first book!</p>
          <a href="/" className="btn btn-primary" style={{ marginTop: '20px' }}>
            Browse Books
          </a>
        </div>
      )}
    </div>
  );
};

export default MyBooks;
