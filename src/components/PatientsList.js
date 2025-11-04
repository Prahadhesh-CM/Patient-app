// src/components/PatientList.js

// Import necessary modules from React and external libraries
import React, { useState, useEffect } from 'react';
// useNavigate is for navigating between routes (e.g., to patient details)
// useSearchParams is for reading and writing URL query parameters (like ?page=1)
import { useNavigate, useSearchParams } from 'react-router-dom';
// axios is a popular library for making HTTP requests (API calls)
import axios from 'axios';

// Define a constant for how many items show per page
const PAGE_SIZE = 5;

const PatientList = () => {
  // --- STATE MANAGEMENT ---
  // useState hooks to store data and control loading state
  const [allPatients, setAllPatients] = useState([]); // Stores all patients fetched from the API
  const [doctors, setDoctors] = useState([]);         // Stores all doctors fetched from the API
  const [loading, setLoading] = useState(true);       // Tracks if data is currently being fetched
  
  // Hooks from react-router-dom
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams(); // Hook to manage URL query parameters

  // --- READ URL PARAMETERS (Source of Truth for Filters) ---
  // Read the current page number from the URL, defaulting to '1'
  const currentPage = parseInt(searchParams.get('page') || '1', 10);
  // Read the search text from the URL, defaulting to an empty string
  const currentSearchTerm = searchParams.get('search') || '';
  // Read the doctor filter text from the URL, defaulting to an empty string
  const currentDoctorFilter = searchParams.get('doctor') || '';
  // Read the disease filter text from the URL, defaulting to an empty string
  const currentDiseaseFilter = searchParams.get('disease') || '';
  
  // --- DATA FETCHING (Runs only once on component load) ---
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Use Promise.all to fetch patients and doctors concurrently (at the same time)
        const [patientsRes, doctorsRes] = await Promise.all([
          axios.get('http://localhost:5000/patients'),
          axios.get('http://localhost:5000/doctors')
        ]);
        // Store the fetched data in the component's state
        setAllPatients(patientsRes.data);
        setDoctors(doctorsRes.data);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        // Always set loading to false when the fetch operation finishes (success or failure)
        setLoading(false);
      }
    };
    fetchData();
  }, []); // The empty array [] means this effect runs ONLY once after the initial render

  // --- DATA PROCESSING: Mapping Doctor IDs to Names ---
  // Create a quick lookup map (object) from Doctor ID to Doctor Name
  const doctorNameMap = doctors.reduce((map, doc) => {
    map[doc.id] = doc.name;
    return map;
  }, {});

  // --- DATA PROCESSING: Filtering Logic ---
  const filteredPatients = allPatients.filter(patient => {
    // 1. Check for name/ID search match (case-insensitive)
    const matchesSearch = patient.name.toLowerCase().includes(currentSearchTerm.toLowerCase()) || 
                          String(patient.id).includes(currentSearchTerm);
    
    // Get the doctor name using the map for the current patient
    const doctorName = doctorNameMap[patient.doctorId] || '';
    
    // 2. Check for doctor filter match (must include the filter text, or if filter is empty, it matches)
    const matchesDoctor = !currentDoctorFilter || doctorName.toLowerCase().includes(currentDoctorFilter.toLowerCase());
    
    // 3. Check for disease filter match (must include the filter text, or if filter is empty, it matches)
    const matchesDisease = !currentDiseaseFilter || patient.disease.toLowerCase().includes(currentDiseaseFilter.toLowerCase());

    // Only include the patient if ALL criteria are met
    return matchesSearch && matchesDoctor && matchesDisease;
  });

  // --- DATA PROCESSING: Pagination Logic ---
  // Calculate the total number of pages needed for the filtered data
  const totalPages = Math.ceil(filteredPatients.length / PAGE_SIZE);
  // Calculate the index where the current page starts
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  // Get only the patients for the current page using the slice method
  const paginatedPatients = filteredPatients.slice(startIndex, startIndex + PAGE_SIZE);

  // --- EVENT HANDLER: Pagination ---
  const handlePageChange = (newPage) => {
    const newParams = new URLSearchParams(searchParams); // Create a mutable copy of current params
    if (newPage > 1) {
      newParams.set('page', newPage); // Set the page number if greater than 1
    } else {
      newParams.delete('page');      // Remove 'page' parameter if returning to page 1 (clean URL)
    }
    setSearchParams(newParams); // Update the URL, which triggers a re-render
  };
  
  // --- EVENT HANDLER: Filters/Search ---
  const handleFilterChange = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.delete('page'); // IMPORTANT: Always reset to page 1 when any filter/search changes

    if (value) {
      newParams.set(key, value); // Set the filter parameter (e.g., 'search', 'doctor')
    } else {
      newParams.delete(key);    // Remove the filter parameter if the input is cleared
    }
    setSearchParams(newParams); // Update the URL
  };

  // --- LOADING RENDER ---
  if (loading) return <p>Loading patient list...</p>;

  // --- MAIN RENDER ---
  return (
    <>
      <h2>📋 Patient List</h2>
      
      {/* Search and Filter UI */}
      <div className="filter-controls">
        {/* Search Input: Updates the 'search' URL parameter */}
        <input
          type="text"
          placeholder="Search by Name/ID"
          value={currentSearchTerm}
          onChange={(e) => handleFilterChange('search', e.target.value)}
        />
        {/* Doctor Filter Input: Updates the 'doctor' URL parameter */}
        <input
          type="text"
          placeholder="Filter by Doctor Name"
          value={currentDoctorFilter}
          onChange={(e) => handleFilterChange('doctor', e.target.value)}
        />
        {/* Disease Filter Dropdown: Updates the 'disease' URL parameter */}
        <select
          value={currentDiseaseFilter}
          onChange={(e) => handleFilterChange('disease', e.target.value)}
        >
          <option value="">Filter by Disease</option>
          <option value="Fever">Fever</option>
          <option value="Allergy">Allergy</option>
          <option value="Diabetes">Diabetes</option>
          <option value="Migraine">Migraine</option>
          <option value="Skin Rash">Skin Rash</option>
        </select>
        {/* Button to clear all filters and search parameters */}
        <button onClick={() => setSearchParams({})} className="btn-danger">
          Clear Filters
        </button>
      </div>

      {/* Patient Table */}
      <table className="patient-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Age</th>
            <th>Disease</th>
            <th>Doctor</th>
            <th>Details</th>
          </tr>
        </thead>
        <tbody>
          {/* Map over the patients for the CURRENT page */}
          {paginatedPatients.map(patient => (
            <tr key={patient.id}>
              <td>{patient.id}</td>
              <td>{patient.name}</td>
              <td>{patient.age}</td>
              <td>{patient.disease}</td>
              {/* Use the lookup map to display the doctor's name */}
              <td>{doctorNameMap[patient.doctorId] || 'N/A'}</td>
              <td>
                {/* Button to navigate to the detailed view of the patient */}
                <button onClick={() => navigate(`/patients/${patient.id}`)}>
                  View
                </button>
              </td>
            </tr>
          ))}
          {/* Display a message if the filtered list is empty */}
          {filteredPatients.length === 0 && (
            <tr><td colSpan="6" style={{textAlign: 'center', padding: '20px'}}>No patients match the current criteria.</td></tr>
          )}
        </tbody>
      </table>

      {/* Pagination Controls */}
      {/* Only show controls if there is more than one page */}
      {totalPages > 1 && (
        <div className="pagination-controls">
          <button 
            onClick={() => handlePageChange(currentPage - 1)} 
            disabled={currentPage === 1} // Disable if on the first page
          >
            Previous
          </button>
          <span>Page {currentPage} of {totalPages}</span>
          <button 
            onClick={() => handlePageChange(currentPage + 1)} 
            disabled={currentPage === totalPages} // Disable if on the last page
          >
            Next
          </button>
        </div>
      )}
    </>
  );
};

export default PatientList;