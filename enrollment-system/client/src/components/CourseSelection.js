import React, { useState, useEffect } from 'react';
import axios from 'axios';

const CourseSelection = () => {
  const [programs, setPrograms] = useState([]);
  const [selectedProgram, setSelectedProgram] = useState('');
  const [yearLevels, setYearLevels] = useState([]);
  const [selectedYear, setSelectedYear] = useState('');
  const [semesters, setSemesters] = useState([]);
  const [selectedSemester, setSelectedSemester] = useState('');
  const [subjects, setSubjects] = useState([]);
  const [selectedSubjects, setSelectedSubjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [enrollmentData, setEnrollmentData] = useState({
    academic_year: '2024-2025',
    notes: ''
  });

  // Fetch available programs on component mount
  useEffect(() => {
    fetchPrograms();
  }, []);

  // Fetch year levels when program changes
  useEffect(() => {
    if (selectedProgram) {
      fetchYearLevels(selectedProgram);
      setSelectedYear('');
      setSelectedSemester('');
      setSubjects([]);
      setSelectedSubjects([]);
    }
  }, [selectedProgram]);

  // Fetch semesters when year changes
  useEffect(() => {
    if (selectedProgram && selectedYear) {
      fetchSemesters(selectedProgram, selectedYear);
      setSelectedSemester('');
      setSubjects([]);
      setSelectedSubjects([]);
    }
  }, [selectedProgram, selectedYear]);

  // Fetch subjects when semester changes
  useEffect(() => {
    if (selectedProgram && selectedYear && selectedSemester) {
      fetchSubjects(selectedProgram, selectedYear, selectedSemester);
    }
  }, [selectedProgram, selectedYear, selectedSemester]);

  const fetchPrograms = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/course-selection/programs');
      setPrograms(response.data.data);
    } catch (error) {
      setError('Failed to fetch programs');
      console.error('Error fetching programs:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchYearLevels = async (programCode) => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/course-selection/year-levels/${programCode}`);
      setYearLevels(response.data.data.available_year_levels);
    } catch (error) {
      setError('Failed to fetch year levels');
      console.error('Error fetching year levels:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSemesters = async (programCode, yearLevel) => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/course-selection/semesters/${programCode}/${yearLevel}`);
      setSemesters(response.data.data.available_semesters);
    } catch (error) {
      setError('Failed to fetch semesters');
      console.error('Error fetching semesters:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSubjects = async (programCode, yearLevel, semester) => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/course-selection/subjects/${programCode}/${yearLevel}/${semester}`);
      setSubjects(response.data.data.subjects);
      setError('');
    } catch (error) {
      setError('Failed to fetch subjects');
      console.error('Error fetching subjects:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleProgramChange = (e) => {
    setSelectedProgram(e.target.value);
  };

  const handleYearChange = (e) => {
    setSelectedYear(e.target.value);
  };

  const handleSemesterChange = (e) => {
    setSelectedSemester(e.target.value);
  };

  const handleSubjectSelection = (subjectId, isSelected) => {
    if (isSelected) {
      setSelectedSubjects(prev => [...prev, subjectId]);
    } else {
      setSelectedSubjects(prev => prev.filter(id => id !== subjectId));
    }
  };

  const handleSelectAllSubjects = () => {
    if (selectedSubjects.length === subjects.length) {
      setSelectedSubjects([]);
    } else {
      setSelectedSubjects(subjects.map(subject => subject.id));
    }
  };

  const handleEnrollmentDataChange = (e) => {
    setEnrollmentData({
      ...enrollmentData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmitEnrollment = async (e) => {
    e.preventDefault();
    
    if (selectedSubjects.length === 0) {
      setError('Please select at least one subject');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setSuccess('');

      const enrollmentPayload = {
        course_code: selectedProgram,
        year_level: selectedYear,
        semester: selectedSemester,
        academic_year: enrollmentData.academic_year,
        selected_subjects: selectedSubjects,
        notes: enrollmentData.notes
      };

      const response = await axios.post('/api/enrollment', enrollmentPayload);
      
      if (response.data.success) {
        setSuccess('Enrollment submitted successfully!');
        // Reset form
        setSelectedSubjects([]);
        setEnrollmentData({
          academic_year: '2024-2025',
          notes: ''
        });
      }
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to submit enrollment');
      console.error('Error submitting enrollment:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSelectedProgramName = () => {
    const program = programs.find(p => p.code === selectedProgram);
    return program ? program.name : '';
  };

  const getSelectedSubjectsData = () => {
    return subjects.filter(subject => selectedSubjects.includes(subject.id));
  };

  const calculateTotalUnits = () => {
    return getSelectedSubjectsData().reduce((sum, subject) => sum + parseFloat(subject.units), 0);
  };

  if (loading && !programs.length) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Course Selection & Enrollment
          </h1>
          <p className="text-lg text-gray-600">
            Select your program, year level, and semester to view available subjects
          </p>
        </div>

        {/* Selection Form */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">Program Selection</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Program Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Program
              </label>
              <select
                value={selectedProgram}
                onChange={handleProgramChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Choose a program...</option>
                {programs.map((program) => (
                  <option key={program.code} value={program.code}>
                    {program.code} - {program.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Year Level Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Year Level
              </label>
              <select
                value={selectedYear}
                onChange={handleYearChange}
                disabled={!selectedProgram}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
              >
                <option value="">Select year level...</option>
                {yearLevels.map((year) => (
                  <option key={year} value={year}>
                    {year} Year
                  </option>
                ))}
              </select>
            </div>

            {/* Semester Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Semester
              </label>
              <select
                value={selectedSemester}
                onChange={handleSemesterChange}
                disabled={!selectedYear}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
              >
                <option value="">Select semester...</option>
                {semesters.map((semester) => (
                  <option key={semester} value={semester}>
                    {semester} Semester
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Error and Success Display */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-6">
            {success}
          </div>
        )}

        {/* Subjects Display and Enrollment Form */}
        {subjects.length > 0 && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="mb-6">
              <h2 className="text-2xl font-semibold text-gray-800 mb-2">
                Available Subjects & Enrollment
              </h2>
              <p className="text-gray-600">
                {getSelectedProgramName()} - {selectedYear} Year, {selectedSemester} Semester
              </p>
              <p className="text-sm text-gray-500 mt-1">
                Total: {subjects.length} subjects available
              </p>
            </div>

            {/* Subject Selection */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800">Select Subjects</h3>
                <button
                  onClick={handleSelectAllSubjects}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  {selectedSubjects.length === subjects.length ? 'Deselect All' : 'Select All'}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {subjects.map((subject) => (
                  <div
                    key={subject.id}
                    className={`border rounded-lg p-4 cursor-pointer transition-all ${
                      selectedSubjects.includes(subject.id)
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => handleSubjectSelection(subject.id, !selectedSubjects.includes(subject.id))}
                  >
                    <div className="flex items-start space-x-3">
                      <input
                        type="checkbox"
                        checked={selectedSubjects.includes(subject.id)}
                        onChange={(e) => handleSubjectSelection(subject.id, e.target.checked)}
                        className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{subject.code}</h4>
                        <p className="text-sm text-gray-600">{subject.name}</p>
                        <div className="mt-2 flex items-center space-x-4 text-xs text-gray-500">
                          <span>{subject.units} units</span>
                          <span className={`px-2 py-1 rounded-full ${
                            subject.subject_type === 'Lecture-Laboratory' 
                              ? 'bg-blue-100 text-blue-800'
                              : subject.subject_type === 'Lecture'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-purple-100 text-purple-800'
                          }`}>
                            {subject.subject_type}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Enrollment Form */}
            <form onSubmit={handleSubmitEnrollment} className="border-t pt-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Enrollment Details</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Academic Year
                  </label>
                  <input
                    type="text"
                    name="academic_year"
                    value={enrollmentData.academic_year}
                    onChange={handleEnrollmentDataChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Notes (Optional)
                  </label>
                  <input
                    type="text"
                    name="notes"
                    value={enrollmentData.notes}
                    onChange={handleEnrollmentDataChange}
                    placeholder="Any special requests or notes..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Summary */}
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <h4 className="font-medium text-gray-800 mb-3">Enrollment Summary</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Selected Subjects:</span>
                    <p className="font-medium">{selectedSubjects.length}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Total Units:</span>
                    <p className="font-medium">{calculateTotalUnits()}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Program:</span>
                    <p className="font-medium">{selectedProgram}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Year & Semester:</span>
                    <p className="font-medium">{selectedYear} - {selectedSemester}</p>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={selectedSubjects.length === 0 || loading}
                  className="px-6 py-3 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                  {loading ? 'Submitting...' : 'Submit Enrollment'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-2 text-gray-600">Loading...</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseSelection;
