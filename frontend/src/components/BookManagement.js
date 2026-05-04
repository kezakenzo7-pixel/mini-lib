import React, { useState, useEffect } from 'react';
import axios from 'axios';

const BookManagement = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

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

  const handleDeleteBook = async (bookId) => {
    if (!window.confirm('Are you sure you want to delete this book? This action cannot be undone.')) {
      return;
    }

    setError('');
    setSuccess('');

    try {
      await axios.delete(`/api/books/${bookId}`);
      setSuccess('Book deleted successfully!');
      fetchBooks(); // Refresh the list
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete book');
    }
  };

  if (loading) {
    return <div className="text-center">Loading books...</div>;
  }

  return (
    <div>
      <h2 style={{ marginBottom: '30px', color: 'white' }}>📚 Book Management</h2>
      
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}
      
      {books.length > 0 ? (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Cover</th>
                <th>Title</th>
                <th>Author</th>
                <th>ISBN</th>
                <th>Genre</th>
                <th>Total Copies</th>
                <th>Available</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {books.map((book) => (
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
                  <td>{book.isbn || 'N/A'}</td>
                  <td>{book.genre || 'N/A'}</td>
                  <td>{book.total_copies}</td>
                  <td style={{ 
                    color: book.available_copies > 0 ? '#28a745' : '#dc3545',
                    fontWeight: 'bold'
                  }}>
                    {book.available_copies}
                  </td>
                  <td>
                    <button 
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDeleteBook(book.id)}
                      disabled={book.available_copies < book.total_copies}
                      title={book.available_copies < book.total_copies ? 'Cannot delete book with borrowed copies' : 'Delete book'}
                    >
                      🗑️ Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="card text-center">
          <p style={{ color: '#666' }}>No books in the library.</p>
        </div>
      )}
    </div>
  );
};

export default BookManagement;
