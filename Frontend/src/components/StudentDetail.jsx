import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const StudentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);

  useEffect(() => {
    axios.get(`http://localhost:8081/students/${id}`)
      .then(res => setStudent(res.data))
      .catch(err => console.error(err));
  }, [id]);

  const handleDelete = () => {
    const confirmDelete = window.confirm("Are you sure you want to delete this student?");
    if (!confirmDelete) return;

    axios.delete(`http://localhost:8081/students/${id}`)
      .then(() => {
        alert("Student deleted successfully.");
        navigate('/');
      })
      .catch(err => {
        console.error(err);
        alert("Failed to delete student.");
      });
  };

  if (!student) return <div className="text-center mt-5">Loading...</div>;

  return (
    <div className="container mt-4">
      <div className="d-flex flex-column flex-sm-row gap-2 justify-content-between align-items-sm-center mb-3">
        <Link to="/" className="btn btn-outline-secondary">← Back</Link>
        <div className="d-grid d-sm-flex gap-2">
          <Link to={`/edit/${student.id}`} className="btn btn-primary btn-sm">Edit</Link>
          <button className="btn btn-danger btn-sm" onClick={handleDelete}>Delete</button>
        </div>
      </div>
      <div className="card shadow-sm">
        <div className="card-body p-4">
          <div className="d-flex flex-column flex-md-row align-items-center align-items-md-start gap-4">
            {student.profile ? (
              <img
                src={`http://localhost:8081/uploads/${student.profile}`}
                alt="Profile"
                className="avatar avatar-lg"
              />
            ) : (
              <div className="avatar avatar-lg">{(student.name || '?').split(' ').slice(0,2).map(p=>p[0]).join('').toUpperCase()}</div>
            )}
            <div>
              <h4 className="mb-1">{student.name}</h4>
              <div className="text-muted">{student.email}</div>
            </div>
          </div>

          <hr className="my-4" />
          <div className="row g-3">
            <div className="col-12 col-sm-6 col-lg-3">
              <div className="text-muted small">Age</div>
              <div className="fw-semibold">{student.age}</div>
            </div>
            <div className="col-12 col-sm-6 col-lg-3">
              <div className="text-muted small">Gender</div>
              <div>
                <span className={`badge ${student.gender === 'Male' ? 'text-bg-primary' : 'text-bg-warning'}`}>{student.gender}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDetail;
