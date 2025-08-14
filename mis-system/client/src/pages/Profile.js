import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useForm } from 'react-hook-form';
import { User, Mail, Phone, MapPin, Lock, Save, Eye, EyeOff } from 'lucide-react';

const Profile = () => {
  const { user, updateProfile, changePassword } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const profileForm = useForm({
    defaultValues: {
      first_name: user?.first_name || '',
      last_name: user?.last_name || '',
      phone: user?.phone || '',
      address: user?.address || ''
    }
  });

  const passwordForm = useForm();

  const onUpdateProfile = async (data) => {
    setIsUpdating(true);
    const result = await updateProfile(data);
    setIsUpdating(false);
    
    if (result.success) {
      profileForm.reset(data);
    }
  };

  const onChangePassword = async (data) => {
    setIsUpdating(true);
    const result = await changePassword(data);
    setIsUpdating(false);
    
    if (result.success) {
      passwordForm.reset();
    }
  };

  const tabs = [
    { id: 'profile', name: 'Profile Information', icon: User },
    { id: 'password', name: 'Change Password', icon: Lock }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="md:flex md:items-center md:justify-between">
        <div className="flex-1 min-w-0">
          <h2 className="text-2xl font-bold leading-7 text-secondary-900 sm:text-3xl sm:truncate">
            Profile Settings
          </h2>
          <p className="mt-1 text-sm text-secondary-500">
            Manage your personal information and account settings
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Profile Card */}
        <div className="lg:col-span-1">
          <div className="card">
            <div className="text-center">
              <div className="mx-auto h-20 w-20 rounded-full bg-primary-100 flex items-center justify-center">
                <User className="h-10 w-10 text-primary-600" />
              </div>
              <h3 className="mt-4 text-lg font-medium text-secondary-900">
                {user?.first_name} {user?.last_name}
              </h3>
              <p className="text-sm text-secondary-600 capitalize">{user?.role}</p>
              <p className="text-sm text-secondary-500">ID: {user?.student_id}</p>
            </div>
            
            <div className="mt-6 space-y-3">
              <div className="flex items-center text-sm text-secondary-600">
                <Mail className="h-4 w-4 mr-3" />
                {user?.email}
              </div>
              {user?.phone && (
                <div className="flex items-center text-sm text-secondary-600">
                  <Phone className="h-4 w-4 mr-3" />
                  {user.phone}
                </div>
              )}
              {user?.address && (
                <div className="flex items-center text-sm text-secondary-600">
                  <MapPin className="h-4 w-4 mr-3" />
                  {user.address}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Settings */}
        <div className="lg:col-span-3">
          {/* Tabs */}
          <div className="border-b border-secondary-200 mb-6">
            <nav className="flex space-x-8">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-secondary-500 hover:text-secondary-700 hover:border-secondary-300'
                  }`}
                >
                  <tab.icon className="h-4 w-4 inline mr-2" />
                  {tab.name}
                </button>
              ))}
            </nav>
          </div>

          {/* Profile Information Tab */}
          {activeTab === 'profile' && (
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Personal Information</h3>
                <p className="card-subtitle">
                  Update your personal details and contact information
                </p>
              </div>

              <form onSubmit={profileForm.handleSubmit(onUpdateProfile)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="first_name" className="block text-sm font-medium text-secondary-700">
                      First Name
                    </label>
                    <input
                      id="first_name"
                      type="text"
                      className={`form-input ${profileForm.formState.errors.first_name ? 'border-danger-500' : ''}`}
                      {...profileForm.register('first_name', {
                        required: 'First name is required'
                      })}
                    />
                    {profileForm.formState.errors.first_name && (
                      <p className="mt-1 text-sm text-danger-600">
                        {profileForm.formState.errors.first_name.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="last_name" className="block text-sm font-medium text-secondary-700">
                      Last Name
                    </label>
                    <input
                      id="last_name"
                      type="text"
                      className={`form-input ${profileForm.formState.errors.last_name ? 'border-danger-500' : ''}`}
                      {...profileForm.register('last_name', {
                        required: 'Last name is required'
                      })}
                    />
                    {profileForm.formState.errors.last_name && (
                      <p className="mt-1 text-sm text-danger-600">
                        {profileForm.formState.errors.last_name.message}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-secondary-700">
                    Email Address
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={user?.email || ''}
                    disabled
                    className="form-input bg-secondary-50 text-secondary-500"
                  />
                  <p className="mt-1 text-sm text-secondary-500">
                    Email address cannot be changed. Contact admin if needed.
                  </p>
                </div>

                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-secondary-700">
                    Phone Number
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    className="form-input"
                    placeholder="+1 (555) 123-4567"
                    {...profileForm.register('phone')}
                  />
                </div>

                <div>
                  <label htmlFor="address" className="block text-sm font-medium text-secondary-700">
                    Address
                  </label>
                  <textarea
                    id="address"
                    rows={3}
                    className="form-textarea"
                    placeholder="Enter your full address"
                    {...profileForm.register('address')}
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={isUpdating}
                    className="btn btn-primary"
                  >
                    {isUpdating ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    ) : (
                      <Save className="h-4 w-4 mr-2" />
                    )}
                    {isUpdating ? 'Updating...' : 'Update Profile'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Change Password Tab */}
          {activeTab === 'password' && (
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Change Password</h3>
                <p className="card-subtitle">
                  Update your password to keep your account secure
                </p>
              </div>

              <form onSubmit={passwordForm.handleSubmit(onChangePassword)} className="space-y-6">
                <div>
                  <label htmlFor="currentPassword" className="block text-sm font-medium text-secondary-700">
                    Current Password
                  </label>
                  <div className="relative">
                    <input
                      id="currentPassword"
                      type={showCurrentPassword ? 'text' : 'password'}
                      className={`form-input pr-10 ${passwordForm.formState.errors.currentPassword ? 'border-danger-500' : ''}`}
                      {...passwordForm.register('currentPassword', {
                        required: 'Current password is required'
                      })}
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 pr-3 flex items-center"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    >
                      {showCurrentPassword ? (
                        <EyeOff className="h-5 w-5 text-secondary-400" />
                      ) : (
                        <Eye className="h-5 w-5 text-secondary-400" />
                      )}
                    </button>
                  </div>
                  {passwordForm.formState.errors.currentPassword && (
                    <p className="mt-1 text-sm text-danger-600">
                      {passwordForm.formState.errors.currentPassword.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="newPassword" className="block text-sm font-medium text-secondary-700">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      id="newPassword"
                      type={showNewPassword ? 'text' : 'password'}
                      className={`form-input pr-10 ${passwordForm.formState.errors.newPassword ? 'border-danger-500' : ''}`}
                      {...passwordForm.register('newPassword', {
                        required: 'New password is required',
                        minLength: {
                          value: 6,
                          message: 'Password must be at least 6 characters'
                        }
                      })}
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 pr-3 flex items-center"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                    >
                      {showNewPassword ? (
                        <EyeOff className="h-5 w-5 text-secondary-400" />
                      ) : (
                        <Eye className="h-5 w-5 text-secondary-400" />
                      )}
                    </button>
                  </div>
                  {passwordForm.formState.errors.newPassword && (
                    <p className="mt-1 text-sm text-danger-600">
                      {passwordForm.formState.errors.newPassword.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-secondary-700">
                    Confirm New Password
                  </label>
                  <input
                    id="confirmPassword"
                    type="password"
                    className={`form-input ${passwordForm.formState.errors.confirmPassword ? 'border-danger-500' : ''}`}
                    {...passwordForm.register('confirmPassword', {
                      required: 'Please confirm your new password',
                      validate: value => 
                        value === passwordForm.watch('newPassword') || 'Passwords do not match'
                    })}
                  />
                  {passwordForm.formState.errors.confirmPassword && (
                    <p className="mt-1 text-sm text-danger-600">
                      {passwordForm.formState.errors.confirmPassword.message}
                    </p>
                  )}
                </div>

                <div className="bg-warning-50 border border-warning-200 rounded-lg p-4">
                  <div className="text-sm text-warning-800">
                    <strong>Password Requirements:</strong>
                    <ul className="mt-1 list-disc list-inside space-y-1">
                      <li>At least 6 characters long</li>
                      <li>Should contain a mix of letters and numbers</li>
                      <li>Avoid using personal information</li>
                    </ul>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={isUpdating}
                    className="btn btn-primary"
                  >
                    {isUpdating ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    ) : (
                      <Lock className="h-4 w-4 mr-2" />
                    )}
                    {isUpdating ? 'Changing...' : 'Change Password'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;