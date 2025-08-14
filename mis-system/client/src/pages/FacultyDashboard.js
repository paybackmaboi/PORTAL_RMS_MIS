import React from 'react';
import { useAuth } from '../contexts/AuthContext';

const FacultyDashboard = () => {
  const { user } = useAuth();
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-secondary-900">Faculty Dashboard</h2>
      <p className="text-secondary-700">Welcome, {user?.first_name}! This is your faculty dashboard.</p>
      {/* Add faculty-specific widgets or info here */}
    </div>
  );
};

export default FacultyDashboard;