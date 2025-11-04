// src/components/Dashboard.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Dashboard = () => {
  const [stats, setStats] = useState({ doctors: 0, patients: 0, appointments: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [doctorsRes, patientsRes, appointmentsRes] = await Promise.all([
          axios.get('http://localhost:5000/doctors'),
          axios.get('http://localhost:5000/patients'),
          axios.get('http://localhost:5000/appointments')
        ]);

        setStats({
          doctors: doctorsRes.data.length,
          patients: patientsRes.data.length,
          appointments: appointmentsRes.data.length,
        });
      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
      }
    };
    fetchStats();
  }, []);

  const StatCard = ({ title, value, emoji, className }) => (
    <div className={`stat-card ${className}`}>
      <div style={{ fontSize: '30px', marginBottom: '10px' }}>{emoji}</div>
      <h3>{value}</h3>
      <p>{title}</p>
    </div>
  );

  return (
    <>
      <h2>📊 System Overview</h2>
      <div className="dashboard-grid">
        <StatCard title="Total Doctors" value={stats.doctors} emoji="👨‍⚕️" className="doctors" />
        <StatCard title="Total Patients" value={stats.patients} emoji="🧑‍🤝‍🧑" className="patients" />
        <StatCard title="Total Appointments" value={stats.appointments} emoji="📅" className="appointments" />
      </div>
    </>
  );
};

export default Dashboard;