import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Webcam from 'react-webcam';

const AddStudent = () => {
  const [uploadMethod, setUploadMethod] = useState('file');
  const [form, setForm] = useState({
    name: '',
    email: '',
    age: '',
    gender: '',
  });
  const [profilePic, setProfilePic] = useState(null);
  const [students, setStudents] = useState([]);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();
  const webcamRef = useRef(null);

  useEffect(() => {
    axios.get('http://localhost:8081/students')
      .then(res => setStudents(res.data))
      .catch(err => console.error('Error fetching students:', err));
  }, []);

  const validate = () => {
    const errors = {};
    if (!form.name.trim()) errors.name = 'Name is required';
    if (!form.email.trim()) errors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errors.email = 'Email is invalid';
    if (!form.age) errors.age = 'Age is required';
    if (!form.gender) errors.gender = 'Gender is required';
    return errors;
  };

  const handleCapture = () => {
    const imageSrc = webcamRef.current.getScreenshot();
    if (!imageSrc) return;

    const byteString = atob(imageSrc.split(',')[1]);
    const mimeString = imageSrc.split(',')[0].split(':')[1].split(';')[0];
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) {
      ia[i] = byteString.charCodeAt(i);
    }
    const blob = new Blob([ab], { type: mimeString });
    const file = new File([blob], 'webcam-image.png', { type: mimeString });
    setProfilePic(file);
  };

  const handleSubmit = async e => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const existing = students.find(student => student.email === form.email);
    if (existing) {
      setErrors({ email: 'Email already exists' });
      return;
    }

    try {
      const formData = new FormData();
      formData.append('name', form.name);
      formData.append('email', form.email);
      formData.append('age', form.age);
      formData.append('gender', form.gender);
      if (profilePic) formData.append('profilePic', profilePic);
      await axios.post('http://localhost:8081/students', formData);
      setSuccess('Student added successfully!');
      setForm({ name: '', email: '', age: '', gender: '' });
      setProfilePic(null);
      setTimeout(() => navigate('/'), 1000);
    } catch (err) {
      console.error(err);
      alert('Error adding student');
    }
  };

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  const handleFileChange = e => {
    setProfilePic(e.target.files[0]);
  };

  return (
    <div className="container">
      <div className="row g-4">
        <div className="col-12 col-lg-8">
          <div className="card shadow-sm">
            <div className="card-body p-4">
              <h3 className="mb-1">Add New Student</h3>
              <div className="card-section-title mb-3">Basic Information</div>
              {success && <div className="alert alert-success">{success}</div>}
              <form onSubmit={handleSubmit} encType="multipart/form-data">
                <div className="row g-3">
                  <div className="col-12 col-md-6">
                    <label className="form-label">Name</label>
                    <input
                      type="text"
                      name="name"
                      className={`form-control ${errors.name && 'is-invalid'}`}
                      value={form.name}
                      onChange={handleChange}
                    />
                    {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                  </div>
                  <div className="col-12 col-md-6">
                    <label className="form-label">Email</label>
                    <input
                      type="email"
                      name="email"
                      className={`form-control ${errors.email && 'is-invalid'}`}
                      value={form.email}
                      onChange={handleChange}
                    />
                    {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                  </div>
                  <div className="col-12 col-sm-6 col-md-4">
                    <label className="form-label">Age</label>
                    <input
                      type="number"
                      name="age"
                      className={`form-control ${errors.age && 'is-invalid'}`}
                      value={form.age}
                      onChange={handleChange}
                    />
                    {errors.age && <div className="invalid-feedback">{errors.age}</div>}
                  </div>
                  <div className="col-12 col-sm-6 col-md-4">
                    <label className="form-label">Gender</label>
                    <select
                      name="gender"
                      className={`form-select ${errors.gender && 'is-invalid'}`}
                      value={form.gender}
                      onChange={handleChange}
                    >
                      <option value="">-- Select Gender --</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                    {errors.gender && <div className="invalid-feedback">{errors.gender}</div>}
                  </div>
                </div>

                <div className="mt-4">
                  <div className="card-section-title mb-2">Profile Picture</div>
                  <div className="mb-2 d-flex flex-wrap gap-3 align-items-center">
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="radio"
                        name="uploadMethod"
                        id="uploadFile"
                        value="file"
                        checked={uploadMethod === 'file'}
                        onChange={() => setUploadMethod('file')}
                      />
                      <label className="form-check-label" htmlFor="uploadFile">Upload File</label>
                    </div>
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="radio"
                        name="uploadMethod"
                        id="uploadCamera"
                        value="camera"
                        checked={uploadMethod === 'camera'}
                        onChange={() => setUploadMethod('camera')}
                      />
                      <label className="form-check-label" htmlFor="uploadCamera">Use Camera</label>
                    </div>
                  </div>

                  {uploadMethod === 'file' && (
                    <input
                      type="file"
                      name="profilePic"
                      accept="image/*"
                      className="form-control"
                      onChange={handleFileChange}
                    />
                  )}

                  {uploadMethod === 'camera' && (
                    <div>
                      <Webcam
                        audio={false}
                        ref={webcamRef}
                        screenshotFormat="image/png"
                        width={280}
                        videoConstraints={{ width: 280, facingMode: 'user' }}
                      />
                      <button type="button" className="btn btn-secondary mt-2" onClick={handleCapture}>
                        Capture
                      </button>
                    </div>
                  )}
                </div>

                <div className="mt-4 d-grid d-sm-flex gap-2">
                  <button type="submit" className="btn btn-primary">Add Student</button>
                </div>
              </form>
            </div>
          </div>
        </div>
        <div className="col-12 col-lg-4">
          <div className="card h-100 shadow-sm">
            <div className="card-body p-4">
              <h5 className="mb-3">Tips</h5>
              <ul className="mb-0 small text-muted">
                <li>Use a valid school email.</li>
                <li>Profile pictures help identify students quickly.</li>
                <li>You can switch between file upload and camera.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddStudent;
