import React from 'react';
import { useAuth } from '../contexts/AuthContext';

const RegistrarDashboard = () => {
  const { user } = useAuth();
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-secondary-900">Registrar Dashboard</h2>
      <p className="text-secondary-700">Welcome, {user?.first_name}! This is your registrar dashboard.</p>
      {/* Add registrar-specific widgets or info here */}
    </div>
  );
};

export default RegistrarDashboard;