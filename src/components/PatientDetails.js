// src/components/PatientDetails.js
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';

const PatientDetails = () => {
  const { id } = useParams(); 
  const navigate = useNavigate(); 
  const location = useLocation(); 

  const [patient, setPatient] = useState(null);
  const [doctorName, setDoctorName] = useState('Loading...');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPatientData = async () => {
      try {
        const patientRes = await axios.get(`http://localhost:5000/patients/${id}`);
        const patientData = patientRes.data;
        setPatient(patientData);

        const doctorRes = await axios.get(`http://localhost:5000/doctors/${patientData.doctorId}`);
        setDoctorName(doctorRes.data.name);

      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to load patient details. The patient might not exist.');
      } finally {
        setLoading(false);
      }
    };

    fetchPatientData();
  }, [id]); 

  if (loading) return <p>Loading patient data for ID: {id}...</p>;
  if (error) return <p className="error-message" style={{ color: 'red' }}>Error: {error}</p>;
  if (!patient) return <p>No patient data found.</p>;

  return (
    <div className="details-card">
      <h2>📋 Patient Record: **{patient.name}**</h2>
      
      {/* Patient Info Table */}
      <table className="details-table">
        <tbody>
          <tr><td>ID:</td><td>{patient.id}</td></tr>
          <tr><td>Name:</td><td>{patient.name}</td></tr>
          <tr><td>Age:</td><td>{patient.age}</td></tr>
          <tr><td>Gender:</td><td>{patient.gender}</td></tr>
          <tr><td>Disease:</td><td>{patient.disease}</td></tr>
          <tr><td>Doctor:</td><td>{doctorName}</td></tr>
        </tbody>
      </table>
      
      <button 
        onClick={() => navigate('/patients')} 
        className="btn-primary"
      >
        ← **Back to Patients**
      </button>
      
      <div className="route-info">
        **Current Route (useLocation):** <code>{location.pathname}</code>
      </div>
    </div>
  );
};

export default PatientDetails;