import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';
import axios from '../api/axios';

const DepartmentForm = ({ onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors }, reset } = useForm();

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      // Map frontend fields to backend API fields
      const payload = {
        department_code: data.code,
        name: data.name,
        description: data.description,
        head_of_department: data.head_faculty,
        contact_email: data.contact_email,
        contact_phone: data.contact_phone,
        location: data.location,
        budget: data.budget,
        established_date: data.established_date
      };
      const response = await axios.post('/api/admin/departments', payload);
      toast.success('Department created successfully!');
      reset();
      onSuccess(response.data.department);
      onClose();
    } catch (error) {
      console.error('Error creating department:', error);
      toast.error(error.response?.data?.error || 'Failed to create department');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4">
        <div className="fixed inset-0 bg-secondary-900 bg-opacity-75 transition-opacity" onClick={onClose}></div>
        
        <div className="relative bg-white rounded-lg w-full max-w-md p-6">
          <div className="absolute right-4 top-4">
            <button onClick={onClose} className="text-secondary-400 hover:text-secondary-500">
              <X className="h-5 w-5" />
            </button>
          </div>

          <h3 className="text-lg font-medium text-secondary-900 mb-4">Create New Department</h3>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-secondary-700">
                Department Name
              </label>
              <input
                type="text"
                id="name"
                className={`form-input ${errors.name ? 'border-danger-500' : ''}`}
                {...register('name', { required: 'Department name is required' })}
              />
              {errors.name && (
                <p className="mt-1 text-sm text-danger-500">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="code" className="block text-sm font-medium text-secondary-700">
                Department Code
              </label>
              <input
                type="text"
                id="code"
                className={`form-input ${errors.code ? 'border-danger-500' : ''}`}
                {...register('code', { required: 'Department code is required' })}
              />
              {errors.code && (
                <p className="mt-1 text-sm text-danger-500">{errors.code.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-secondary-700">
                Description
              </label>
              <textarea
                id="description"
                rows={3}
                className={`form-textarea ${errors.description ? 'border-danger-500' : ''}`}
                {...register('description')}
              />
            </div>

            <div>
              <label htmlFor="head_faculty" className="block text-sm font-medium text-secondary-700">
                Head of Department
              </label>
              <input
                type="text"
                id="head_faculty"
                className={`form-input ${errors.head_faculty ? 'border-danger-500' : ''}`}
                {...register('head_faculty')}
              />
            </div>

            <div>
              <label htmlFor="contact_email" className="block text-sm font-medium text-secondary-700">
                Contact Email
              </label>
              <input
                type="email"
                id="contact_email"
                className={`form-input ${errors.contact_email ? 'border-danger-500' : ''}`}
                {...register('contact_email', {
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Invalid email address'
                  }
                })}
              />
              {errors.contact_email && (
                <p className="mt-1 text-sm text-danger-500">{errors.contact_email.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="contact_phone" className="block text-sm font-medium text-secondary-700">
                Contact Phone
              </label>
              <input
                type="text"
                id="contact_phone"
                className={`form-input ${errors.contact_phone ? 'border-danger-500' : ''}`}
                {...register('contact_phone')}
              />
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                type="button"
                onClick={onClose}
                className="btn btn-secondary"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? 'Creating...' : 'Create Department'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default DepartmentForm;