import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from "react-router-dom";

function App() {
  const [students, setStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [alert, setAlert] = useState({ show: false, message: '', type: 'success' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [genderFilter, setGenderFilter] = useState('All');
  const [sortKey, setSortKey] = useState('name');
  const [sortDir, setSortDir] = useState('asc');
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [visibleColumns, setVisibleColumns] = useState({ email: true, age: true, gender: true });

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = () => {
    setLoading(true);
    setError('');
    axios.get('http://localhost:8081/students')
      .then(res => {
        setStudents(res.data);
      })
      .catch(() => setError('Failed to load students'))
      .finally(() => setLoading(false));
  };

  const showAlert = (message, type = 'success') => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert({ show: false, message: '', type: 'success' }), 3000);
  };

  const handleDelete = (id) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this student?");
    if (!confirmDelete) return;

    axios.delete(`http://localhost:8081/students/${id}`)
      .then(() => {
        fetchStudents();
        setAlert({ type: "success", message: "Student deleted successfully!", show: true });
      })
      .catch((err) => {
        console.error(err);
        setAlert({ type: "danger", message: "Error deleting student.", show: true });
      });
  };

  const filtered = students
    .filter(s =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.email.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .filter(s => genderFilter === 'All' ? true : s.gender === genderFilter);

  const sorted = [...filtered].sort((a, b) => {
    const dir = sortDir === 'asc' ? 1 : -1;
    const aVal = a[sortKey];
    const bVal = b[sortKey];
    if (aVal == null && bVal == null) return 0;
    if (aVal == null) return -1 * dir;
    if (bVal == null) return 1 * dir;
    if (typeof aVal === 'number' && typeof bVal === 'number') {
      return (aVal - bVal) * dir;
    }
    return String(aVal).localeCompare(String(bVal)) * dir;
  });

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const currentPageSafe = Math.min(currentPage, totalPages);
  const startIndex = (currentPageSafe - 1) * pageSize;
  const pageItems = sorted.slice(startIndex, startIndex + pageSize);

  const handleSort = key => {
    if (sortKey === key) {
      setSortDir(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, genderFilter, pageSize]);

  const toggleVisible = (key) => {
    setVisibleColumns(prev => {
      const next = { ...prev, [key]: !prev[key] };
      if (!next[key] && sortKey === key) {
        setSortKey('name');
        setSortDir('asc');
      }
      return next;
    });
  };

  const csvEscape = (value) => {
    const str = value == null ? '' : String(value);
    if (/[",\n]/.test(str)) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  };

  const formatDateTimeId = (date) => {
    const pad = (n) => String(n).padStart(2, '0');
    const yyyy = date.getFullYear();
    const mm = pad(date.getMonth() + 1);
    const dd = pad(date.getDate());
    const hh = pad(date.getHours());
    const mi = pad(date.getMinutes());
    const ss = pad(date.getSeconds());
    return `${yyyy}${mm}${dd}_${hh}${mi}${ss}`;
  };

  const handleExportCsv = () => {
    const now = new Date();
    const exportId = formatDateTimeId(now);
    const headers = ['ID', 'Name'];
    if (visibleColumns.email) headers.push('Email');
    if (visibleColumns.age) headers.push('Age');
    if (visibleColumns.gender) headers.push('Gender');
    headers.push('ExportedAt');

    const lines = [headers.map(csvEscape).join(',')];
    sorted.forEach(s => {
      const row = [s.id, s.name];
      if (visibleColumns.email) row.push(s.email || '');
      if (visibleColumns.age) row.push(s.age != null ? s.age : '');
      if (visibleColumns.gender) row.push(s.gender || '');
      row.push(exportId);
      lines.push(row.map(csvEscape).join(','));
    });

    const csvContent = '\ufeff' + lines.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `students_${exportId}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const getInitials = (fullName = '') => {
    const parts = fullName.trim().split(/\s+/).slice(0, 2);
    return parts.map(p => p.charAt(0).toUpperCase()).join('') || '?';
  };

  return (
    <div className="container my-4">
      <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-3">
        <div>
          <h2 className="mb-0">Student Management</h2>
          <div className="text-muted">Manage, search, and review student records</div>
        </div>
        <Link to="/students/new" className="btn btn-primary align-self-md-start">+ Add Student</Link>
      </div>

      {alert.show && (
        <div className={`alert alert-${alert.type}`} role="alert">
          {alert.message}
        </div>
      )}
      {error && (
        <div className="alert alert-danger" role="alert">
          {error} <button className="btn btn-sm btn-light ms-2" onClick={fetchStudents}>Retry</button>
        </div>
      )}

      <div className="row g-2 align-items-end mb-3">
        <div className="col-12 col-md-6">
          <label className="form-label">Search</label>
          <div className="input-group">
            <input
              type="text"
              placeholder="Search by name or email"
              className="form-control"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
            <span className="input-group-text">🔎</span>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <label className="form-label">Gender</label>
          <select className="form-select" value={genderFilter} onChange={e => setGenderFilter(e.target.value)}>
            <option>All</option>
            <option>Male</option>
            <option>Female</option>
          </select>
        </div>
        <div className="col-6 col-md-3">
          <label className="form-label">Rows per page</label>
          <select className="form-select" value={pageSize} onChange={e => setPageSize(Number(e.target.value))}>
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
          </select>
        </div>
      </div>

      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
        <div className="text-muted small">
          Showing {sorted.length === 0 ? 0 : startIndex + 1}-{Math.min(sorted.length, startIndex + pageSize)} of {sorted.length} results
        </div>
        <div className="d-grid d-sm-flex gap-2 align-items-center">
          {loading && <div className="spinner-border spinner-border-sm text-secondary" role="status"><span className="visually-hidden">Loading...</span></div>}
          <button className="btn btn-outline-success btn-sm" onClick={handleExportCsv}>Export CSV</button>
          <div className="btn-group">
            <button type="button" className="btn btn-outline-secondary btn-sm dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">
              Columns
            </button>
            <div className="dropdown-menu dropdown-menu-end p-3" style={{ minWidth: '220px' }}>
              <div className="form-check mb-2">
                <input className="form-check-input" type="checkbox" id="colEmail" checked={visibleColumns.email} onChange={() => toggleVisible('email')} />
                <label className="form-check-label" htmlFor="colEmail">Email</label>
              </div>
              <div className="form-check mb-2">
                <input className="form-check-input" type="checkbox" id="colAge" checked={visibleColumns.age} onChange={() => toggleVisible('age')} />
                <label className="form-check-label" htmlFor="colAge">Age</label>
              </div>
              <div className="form-check">
                <input className="form-check-input" type="checkbox" id="colGender" checked={visibleColumns.gender} onChange={() => toggleVisible('gender')} />
                <label className="form-check-label" htmlFor="colGender">Gender</label>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="table-responsive">
        <table className="table table-striped table-hover table-sm table-sticky-header">
          <thead className="table-dark">
            <tr>
              <th className="text-nowrap" role="button" onClick={() => handleSort('id')}>ID {sortKey==='id' ? (sortDir==='asc'?'▲':'▼') : ''}</th>
              <th className="text-nowrap" role="button" onClick={() => handleSort('name')}>Student {sortKey==='name' ? (sortDir==='asc'?'▲':'▼') : ''}</th>
              {visibleColumns.email && (
                <th className="d-none d-lg-table-cell" role="button" onClick={() => handleSort('email')}>Email {sortKey==='email' ? (sortDir==='asc'?'▲':'▼') : ''}</th>
              )}
              {visibleColumns.age && (
                <th className="d-none d-md-table-cell" role="button" onClick={() => handleSort('age')}>Age {sortKey==='age' ? (sortDir==='asc'?'▲':'▼') : ''}</th>
              )}
              {visibleColumns.gender && (
                <th className="text-nowrap" role="button" onClick={() => handleSort('gender')}>Gender {sortKey==='gender' ? (sortDir==='asc'?'▲':'▼') : ''}</th>
              )}
              <th className="text-nowrap">Actions</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map(student => (
              <tr key={student.id}>
                <td className="text-muted">{student.id}</td>
                <td>
                  <div className="d-flex align-items-center">
                    {student.profile ? (
                      <img
                        src={`http://localhost:8081/uploads/${student.profile}`}
                        alt={student.name}
                        className="avatar me-2"
                      />
                    ) : (
                      <div className="avatar me-2">{getInitials(student.name)}</div>
                    )}
                      <div className="flex-grow-1 mw-100">
                      <div className="fw-semibold truncate">{student.name}</div>
                      {visibleColumns.email && <div className="small text-muted d-lg-none">{student.email}</div>}
                    </div>
                  </div>
                </td>
                {visibleColumns.email && (
                  <td className="d-none d-lg-table-cell">{student.email}</td>
                )}
                {visibleColumns.age && (
                  <td className="d-none d-md-table-cell">{student.age}</td>
                )}
                {visibleColumns.gender && (
                  <td>
                    <span className={`badge ${student.gender === 'Male' ? 'text-bg-primary' : 'text-bg-warning'} bg-opacity-75`}>{student.gender}</span>
                  </td>
                )}
                <td className="actions-stack">
                  <Link to={`/students/${student.id}`} className="btn btn-outline-primary btn-sm me-2">View</Link>
                  <button
                    className="btn btn-outline-danger btn-sm"
                    onClick={() => handleDelete(student.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {sorted.length === 0 && (
              <tr>
                <td colSpan={3 + (visibleColumns.email ? 1 : 0) + (visibleColumns.age ? 1 : 0) + (visibleColumns.gender ? 1 : 0)} className="text-center text-muted">No students found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="d-flex justify-content-between align-items-center mt-3 flex-wrap gap-2">
        <div className="text-muted small">Page {currentPageSafe} of {totalPages}</div>
        <div className="d-grid d-sm-flex gap-2">
          <button className="btn btn-outline-secondary btn-sm" disabled={currentPageSafe <= 1} onClick={() => setCurrentPage(1)}>
            « First
          </button>
          <button className="btn btn-outline-secondary btn-sm" disabled={currentPageSafe <= 1} onClick={() => setCurrentPage(p => Math.max(1, p - 1))}>
            ‹ Prev
          </button>
          <button className="btn btn-outline-secondary btn-sm" disabled={currentPageSafe >= totalPages} onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}>
            Next ›
          </button>
          <button className="btn btn-outline-secondary btn-sm" disabled={currentPageSafe >= totalPages} onClick={() => setCurrentPage(totalPages)}>
            Last »
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
