import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Search, Filter, Plus, BookOpen } from 'lucide-react';
import axios from 'axios';

const Courses = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterLevel, setFilterLevel] = useState('all');
  const [filterSemester, setFilterSemester] = useState('all');

  const fetchCourses = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/courses');
      setCourses(response.data.courses || []);
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course.department.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLevel = filterLevel === 'all' || course.level === filterLevel;
    const matchesSemester = filterSemester === 'all' || course.semester === filterSemester;
    
    return matchesSearch && matchesLevel && matchesSemester;
  });

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="loading h-8 w-48"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card">
              <div className="loading h-6 w-32 mb-2"></div>
              <div className="loading h-4 w-24 mb-4"></div>
              <div className="loading h-4 w-full mb-2"></div>
              <div className="loading h-4 w-3/4"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="md:flex md:items-center md:justify-between">
        <div className="flex-1 min-w-0">
          <h2 className="text-2xl font-bold leading-7 text-secondary-900 sm:text-3xl sm:truncate">
            Courses
          </h2>
          <p className="mt-1 text-sm text-secondary-500">
            Browse and manage available courses
          </p>
        </div>
        {(user?.role === 'admin' || user?.role === 'registrar') && (
          <div className="mt-4 flex md:mt-0 md:ml-4">
            <button className="btn btn-primary">
              <Plus className="h-4 w-4 mr-2" />
              Add Course
            </button>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white shadow-sm border border-secondary-200 rounded-lg p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search courses..."
              className="form-input pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <select
            className="form-select"
            value={filterLevel}
            onChange={(e) => setFilterLevel(e.target.value)}
          >
            <option value="all">All Levels</option>
            <option value="undergraduate">Undergraduate</option>
            <option value="graduate">Graduate</option>
            <option value="postgraduate">Postgraduate</option>
          </select>

          <select
            className="form-select"
            value={filterSemester}
            onChange={(e) => setFilterSemester(e.target.value)}
          >
            <option value="all">All Semesters</option>
            <option value="fall">Fall</option>
            <option value="spring">Spring</option>
            <option value="summer">Summer</option>
          </select>

          <button className="btn btn-secondary">
            <Filter className="h-4 w-4 mr-2" />
            More Filters
          </button>
        </div>
      </div>

      {/* Courses Grid */}
      {filteredCourses.length === 0 ? (
        <div className="text-center py-12">
          <BookOpen className="mx-auto h-12 w-12 text-secondary-400" />
          <h3 className="mt-2 text-sm font-medium text-secondary-900">No courses found</h3>
          <p className="mt-1 text-sm text-secondary-500">
            {searchTerm || filterLevel !== 'all' || filterSemester !== 'all'
              ? 'Try adjusting your search or filters'
              : 'Get started by adding new courses'
            }
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course) => (
            <div key={course.id} className="card hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <BookOpen className="h-8 w-8 text-primary-600" />
                  </div>
                  <div className="ml-3">
                    <h3 className="text-lg font-medium text-secondary-900">
                      {course.course_code}
                    </h3>
                    <p className="text-sm text-secondary-600">
                      {course.department}
                    </p>
                  </div>
                </div>
                <span className={`badge ${course.status === 'active' ? 'badge-success' : 'badge-secondary'}`}>
                  {course.status}
                </span>
              </div>

              <h4 className="text-base font-medium text-secondary-900 mb-2">
                {course.title}
              </h4>

              {course.description && (
                <p className="text-sm text-secondary-600 mb-4 line-clamp-3">
                  {course.description}
                </p>
              )}

              <div className="grid grid-cols-2 gap-4 text-sm text-secondary-600 mb-4">
                <div>
                  <span className="font-medium">Credits:</span> {course.credits}
                </div>
                <div>
                  <span className="font-medium">Level:</span> {course.level}
                </div>
                <div>
                  <span className="font-medium">Semester:</span> {course.semester}
                </div>
                <div>
                  <span className="font-medium">Year:</span> {course.academic_year}
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-secondary-200">
                <div className="text-sm">
                  <span className="text-secondary-600">Enrolled:</span>{' '}
                  <span className="font-medium">{course.enrolled_count || 0}/{course.capacity}</span>
                </div>
                <div className="text-sm font-medium text-primary-600">
                  ${course.fee}
                </div>
              </div>

              <div className="mt-4 flex space-x-2">
                {user?.role === 'student' && (
                  <button className="btn btn-primary btn-sm flex-1">
                    Enroll
                  </button>
                )}
                <button className="btn btn-outline btn-sm">
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {filteredCourses.length > 0 && (
        <div className="bg-white px-4 py-3 border border-secondary-200 rounded-lg flex items-center justify-between">
          <div className="text-sm text-secondary-700">
            Showing {filteredCourses.length} of {courses.length} courses
          </div>
          <div className="flex space-x-2">
            <button className="btn btn-secondary btn-sm" disabled>
              Previous
            </button>
            <button className="btn btn-secondary btn-sm" disabled>
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Courses;