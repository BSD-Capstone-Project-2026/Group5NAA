import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { courseAPI } from '../services/api';
import CourseForm from './CourseForm';

const CourseList = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const { user, logout } = useAuth();

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await courseAPI.getCourses();
      setCourses(response.data.data);
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddCourse = () => {
    setEditingCourse(null);
    setShowForm(true);
  };

  const handleEditCourse = (course) => {
    setEditingCourse(course);
    setShowForm(true);
  };

  const handleDeleteCourse = async (courseId) => {
    if (window.confirm('Are you sure you want to delete this course?')) {
      try {
        await courseAPI.deleteCourse(courseId);
        setCourses(courses.filter(course => course._id !== courseId));
      } catch (error) {
        console.error('Error deleting course:', error);
        alert('Failed to delete course');
      }
    }
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingCourse(null);
    fetchCourses();
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.loading}>Loading courses...</div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>My Courses</h1>
          <p style={styles.welcome}>Welcome back, {user?.name}!</p>
        </div>
        <button onClick={logout} style={styles.logoutBtn}>
          Logout
        </button>
      </div>

      <div style={styles.content}>
        <div style={styles.actionBar}>
          <div style={styles.stats}>
            <span style={styles.statLabel}>Total Courses:</span>
            <span style={styles.statValue}>{courses.length}</span>
          </div>
          <button onClick={handleAddCourse} style={styles.addBtn}>
            + Add Course
          </button>
        </div>

        {showForm && (
          <CourseForm
            course={editingCourse}
            onSuccess={handleFormSuccess}
            onCancel={() => {
              setShowForm(false);
              setEditingCourse(null);
            }}
          />
        )}

        {courses.length === 0 ? (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>📚</div>
            <h3 style={styles.emptyTitle}>No courses yet</h3>
            <p style={styles.emptyText}>
              Start organizing your academic workload by adding your first course
            </p>
            <button onClick={handleAddCourse} style={styles.emptyBtn}>
              Add Your First Course
            </button>
          </div>
        ) : (
          <div style={styles.courseGrid}>
            {courses.map((course) => (
              <div key={course._id} style={styles.courseCard}>
                <div
                  style={{
                    ...styles.courseHeader,
                    background: course.color || '#3B82F6',
                  }}
                >
                  <h3 style={styles.courseName}>{course.courseName}</h3>
                  <span style={styles.courseCode}>{course.courseCode}</span>
                </div>
                
                <div style={styles.courseBody}>
                  {course.instructor && (
                    <div style={styles.courseInfo}>
                      <span style={styles.infoLabel}>👨‍🏫 Instructor:</span>
                      <span style={styles.infoValue}>{course.instructor}</span>
                    </div>
                  )}
                  
                  {course.credits && (
                    <div style={styles.courseInfo}>
                      <span style={styles.infoLabel}>📊 Credits:</span>
                      <span style={styles.infoValue}>{course.credits}</span>
                    </div>
                  )}
                  
                  {course.schedule?.days?.length > 0 && (
                    <div style={styles.courseInfo}>
                      <span style={styles.infoLabel}>📅 Schedule:</span>
                      <span style={styles.infoValue}>
                        {course.schedule.days.join(', ')}
                      </span>
                    </div>
                  )}
                  
                  {course.schedule?.startTime && (
                    <div style={styles.courseInfo}>
                      <span style={styles.infoLabel}>⏰ Time:</span>
                      <span style={styles.infoValue}>
                        {course.schedule.startTime} - {course.schedule.endTime}
                      </span>
                    </div>
                  )}
                  
                  {course.schedule?.location && (
                    <div style={styles.courseInfo}>
                      <span style={styles.infoLabel}>📍 Location:</span>
                      <span style={styles.infoValue}>{course.schedule.location}</span>
                    </div>
                  )}
                  
                  {course.description && (
                    <p style={styles.description}>{course.description}</p>
                  )}
                </div>
                
                <div style={styles.courseActions}>
                  <button
                    onClick={() => handleEditCourse(course)}
                    style={styles.editBtn}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteCourse(course._id)}
                    style={styles.deleteBtn}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    background: '#f5f7fa',
    padding: '20px',
  },
  loading: {
    textAlign: 'center',
    fontSize: '18px',
    marginTop: '50px',
    color: '#666',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '30px',
    background: 'white',
    padding: '20px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
  },
  title: {
    fontSize: '32px',
    fontWeight: 'bold',
    color: '#333',
    margin: 0,
  },
  welcome: {
    color: '#666',
    marginTop: '5px',
  },
  logoutBtn: {
    padding: '10px 20px',
    background: '#e74c3c',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
  },
  content: {
    maxWidth: '1200px',
    margin: '0 auto',
  },
  actionBar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '30px',
    background: 'white',
    padding: '20px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
  },
  stats: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  statLabel: {
    color: '#666',
    fontSize: '16px',
  },
  statValue: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#667eea',
  },
  addBtn: {
    padding: '12px 24px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '16px',
  },
  emptyState: {
    textAlign: 'center',
    padding: '60px 20px',
    background: 'white',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
  },
  emptyIcon: {
    fontSize: '64px',
    marginBottom: '20px',
  },
  emptyTitle: {
    fontSize: '24px',
    color: '#333',
    marginBottom: '10px',
  },
  emptyText: {
    color: '#666',
    marginBottom: '30px',
  },
  emptyBtn: {
    padding: '12px 24px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '16px',
  },
  courseGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
    gap: '20px',
  },
  courseCard: {
    background: 'white',
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
    transition: 'transform 0.2s, box-shadow 0.2s',
  },
  courseHeader: {
    padding: '20px',
    color: 'white',
  },
  courseName: {
    margin: 0,
    fontSize: '20px',
    fontWeight: 'bold',
  },
  courseCode: {
    display: 'block',
    marginTop: '5px',
    fontSize: '14px',
    opacity: 0.9,
  },
  courseBody: {
    padding: '20px',
  },
  courseInfo: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '12px',
    fontSize: '14px',
  },
  infoLabel: {
    color: '#666',
    fontWeight: '500',
  },
  infoValue: {
    color: '#333',
    fontWeight: '600',
  },
  description: {
    marginTop: '15px',
    paddingTop: '15px',
    borderTop: '1px solid #eee',
    color: '#666',
    fontSize: '14px',
    lineHeight: '1.5',
  },
  courseActions: {
    display: 'flex',
    gap: '10px',
    padding: '15px 20px',
    borderTop: '1px solid #eee',
  },
  editBtn: {
    flex: 1,
    padding: '10px',
    background: '#3B82F6',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: '600',
  },
  deleteBtn: {
    flex: 1,
    padding: '10px',
    background: '#e74c3c',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: '600',
  },
};

export default CourseList;
