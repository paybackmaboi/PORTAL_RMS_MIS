import React from 'react';
import { useAuth } from '../contexts/AuthContext';

const AccountingDashboard = () => {
  const { user } = useAuth();
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-secondary-900">Accounting Dashboard</h2>
      <p className="text-secondary-700">Welcome, {user?.first_name}! This is your accounting dashboard.</p>
      {/* Add accounting-specific widgets or info here */}
    </div>
  );
};

export default AccountingDashboard;