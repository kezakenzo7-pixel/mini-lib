import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Reports = () => {
  const [reportType, setReportType] = useState('borrowed-books');
  const [reportData, setReportData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: ''
  });

  useEffect(() => {
    fetchReportData();
  }, [reportType]);

  const fetchReportData = async () => {
    setLoading(true);
    setError('');
    
    try {
      let endpoint = '/api/reports/';
      
      switch(reportType) {
        case 'borrowed-books':
          endpoint += 'borrowed-books';
          break;
        case 'overdue-books':
          endpoint += 'overdue-books';
          break;
        case 'user-activity':
          endpoint += 'user-activity';
          break;
        case 'popular-books':
          endpoint += 'popular-books';
          break;
        default:
          endpoint += 'borrowed-books';
      }

      const params = {};
      if (dateRange.startDate) params.startDate = dateRange.startDate;
      if (dateRange.endDate) params.endDate = dateRange.endDate;

      const response = await axios.get(endpoint, { params });
      setReportData(response.data);
    } catch (err) {
      setError('Failed to fetch report data');
    } finally {
      setLoading(false);
    }
  };

  const handleDateRangeChange = () => {
    fetchReportData();
  };

  const exportToCSV = () => {
    if (reportData.length === 0) return;

    let csvContent = '';
    let headers = [];

    switch(reportType) {
      case 'borrowed-books':
        headers = ['Book Title', 'Author', 'User', 'Borrow Date', 'Due Date', 'Return Date', 'Status'];
        csvContent = headers.join(',') + '\n';
        reportData.forEach(item => {
          csvContent += `"${item.title}","${item.author}","${item.username}","${item.borrow_date}","${item.due_date}","${item.return_date || ''}","${item.status}"\n`;
        });
        break;
      case 'overdue-books':
        headers = ['Book Title', 'Author', 'User', 'Borrow Date', 'Due Date', 'Days Overdue'];
        csvContent = headers.join(',') + '\n';
        reportData.forEach(item => {
          csvContent += `"${item.title}","${item.author}","${item.username}","${item.borrow_date}","${item.due_date}","${item.days_overdue}"\n`;
        });
        break;
      case 'user-activity':
        headers = ['Username', 'Email', 'Books Borrowed', 'Books Returned', 'Currently Borrowed'];
        csvContent = headers.join(',') + '\n';
        reportData.forEach(item => {
          csvContent += `"${item.username}","${item.email}","${item.total_borrowed}","${item.total_returned}","${item.currently_borrowed}"\n`;
        });
        break;
      case 'popular-books':
        headers = ['Book Title', 'Author', 'Times Borrowed', 'Available Copies'];
        csvContent = headers.join(',') + '\n';
        reportData.forEach(item => {
          csvContent += `"${item.title}","${item.author}","${item.times_borrowed}","${item.available_copies}"\n`;
        });
        break;
    }

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${reportType}-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  const getReportTitle = () => {
    switch(reportType) {
      case 'borrowed-books':
        return '📚 Borrowed Books Report';
      case 'overdue-books':
        return '⚠️ Overdue Books Report';
      case 'user-activity':
        return '👥 User Activity Report';
      case 'popular-books':
        return '🏆 Popular Books Report';
      default:
        return '📊 Reports';
    }
  };

  return (
    <div>
      <h2 style={{ marginBottom: '30px', color: 'white' }}>{getReportTitle()}</h2>
      
      {error && <div className="alert alert-error">{error}</div>}
      
      {/* Report Controls */}
      <div className="card" style={{ marginBottom: '30px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', alignItems: 'end' }}>
          <div className="form-group">
            <label>Report Type:</label>
            <select 
              value={reportType} 
              onChange={(e) => setReportType(e.target.value)}
              style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ddd', width: '100%' }}
            >
              <option value="borrowed-books">Borrowed Books</option>
              <option value="overdue-books">Overdue Books</option>
              <option value="user-activity">User Activity</option>
              <option value="popular-books">Popular Books</option>
            </select>
          </div>
          
          <div className="form-group">
            <label>Date Range (Optional):</label>
            <div style={{ display: 'flex', gap: '10px' }}>
              <input
                type="date"
                value={dateRange.startDate}
                onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
                style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}
              />
              <input
                type="date"
                value={dateRange.endDate}
                onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
                style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}
              />
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '10px' }}>
            <button 
              className="btn btn-primary"
              onClick={handleDateRangeChange}
              disabled={loading}
            >
              🔄 Refresh
            </button>
            <button 
              className="btn btn-success"
              onClick={exportToCSV}
              disabled={reportData.length === 0}
            >
              📥 Export CSV
            </button>
          </div>
        </div>
      </div>

      {/* Report Content */}
      {loading ? (
        <div className="text-center">Loading report data...</div>
      ) : reportData.length > 0 ? (
        <div className="card">
          <table className="table">
            <thead>
              {reportType === 'borrowed-books' && (
                <tr>
                  <th>Book Title</th>
                  <th>Author</th>
                  <th>User</th>
                  <th>Borrow Date</th>
                  <th>Due Date</th>
                  <th>Return Date</th>
                  <th>Status</th>
                </tr>
              )}
              {reportType === 'overdue-books' && (
                <tr>
                  <th>Book Title</th>
                  <th>Author</th>
                  <th>User</th>
                  <th>Borrow Date</th>
                  <th>Due Date</th>
                  <th>Days Overdue</th>
                </tr>
              )}
              {reportType === 'user-activity' && (
                <tr>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Books Borrowed</th>
                  <th>Books Returned</th>
                  <th>Currently Borrowed</th>
                </tr>
              )}
              {reportType === 'popular-books' && (
                <tr>
                  <th>Book Title</th>
                  <th>Author</th>
                  <th>Times Borrowed</th>
                  <th>Available Copies</th>
                </tr>
              )}
            </thead>
            <tbody>
              {reportData.map((item, index) => (
                <tr key={index}>
                  {reportType === 'borrowed-books' && (
                    <>
                      <td>{item.title}</td>
                      <td>{item.author}</td>
                      <td>{item.username}</td>
                      <td>{formatDate(item.borrow_date)}</td>
                      <td>{formatDate(item.due_date)}</td>
                      <td>{formatDate(item.return_date)}</td>
                      <td>
                        <span style={{
                          padding: '4px 8px',
                          borderRadius: '4px',
                          fontSize: '12px',
                          fontWeight: 'bold',
                          background: item.status === 'returned' ? '#d4edda' : '#fff3cd',
                          color: item.status === 'returned' ? '#155724' : '#856404'
                        }}>
                          {item.status.toUpperCase()}
                        </span>
                      </td>
                    </>
                  )}
                  {reportType === 'overdue-books' && (
                    <>
                      <td>{item.title}</td>
                      <td>{item.author}</td>
                      <td>{item.username}</td>
                      <td>{formatDate(item.borrow_date)}</td>
                      <td>{formatDate(item.due_date)}</td>
                      <td style={{ color: '#dc3545', fontWeight: 'bold' }}>
                        {item.days_overdue} days
                      </td>
                    </>
                  )}
                  {reportType === 'user-activity' && (
                    <>
                      <td>{item.username}</td>
                      <td>{item.email}</td>
                      <td>{item.total_borrowed}</td>
                      <td>{item.total_returned}</td>
                      <td>{item.currently_borrowed}</td>
                    </>
                  )}
                  {reportType === 'popular-books' && (
                    <>
                      <td>{item.title}</td>
                      <td>{item.author}</td>
                      <td>{item.times_borrowed}</td>
                      <td>{item.available_copies}</td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          
          <div style={{ marginTop: '20px', textAlign: 'center', color: '#666' }}>
            <p>Total Records: {reportData.length}</p>
          </div>
        </div>
      ) : (
        <div className="card text-center">
          <p style={{ color: '#666' }}>No data available for this report.</p>
        </div>
      )}
    </div>
  );
};

export default Reports;
