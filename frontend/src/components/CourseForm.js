import React, { useState, useEffect } from 'react';
import { courseAPI } from '../services/api';

const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const CourseForm = ({ course, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    courseName: '',
    courseCode: '',
    instructor: '',
    credits: '',
    days: [],
    startTime: '',
    endTime: '',
    location: '',
    semester: '',
    description: '',
    color: '#3B82F6',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (course) {
      setFormData({
        courseName: course.courseName || '',
        courseCode: course.courseCode || '',
        instructor: course.instructor || '',
        credits: course.credits || '',
        days: course.schedule?.days || [],
        startTime: course.schedule?.startTime || '',
        endTime: course.schedule?.endTime || '',
        location: course.schedule?.location || '',
        semester: course.semester || '',
        description: course.description || '',
        color: course.color || '#3B82F6',
      });
    }
  }, [course]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleDayToggle = (day) => {
    setFormData(prev => ({
      ...prev,
      days: prev.days.includes(day)
        ? prev.days.filter(d => d !== day)
        : [...prev.days, day]
    }));
  };

  const validate = () => {
    const newErrors = {};
    
    if (!formData.courseName.trim()) {
      newErrors.courseName = 'Course name is required';
    }
    
    if (!formData.courseCode.trim()) {
      newErrors.courseCode = 'Course code is required';
    }
    
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    
    const courseData = {
      courseName: formData.courseName,
      courseCode: formData.courseCode,
      instructor: formData.instructor,
      credits: formData.credits ? Number(formData.credits) : undefined,
      schedule: {
        days: formData.days,
        startTime: formData.startTime,
        endTime: formData.endTime,
        location: formData.location,
      },
      semester: formData.semester,
      description: formData.description,
      color: formData.color,
    };

    try {
      if (course) {
        await courseAPI.updateCourse(course._id, courseData);
      } else {
        await courseAPI.createCourse(courseData);
      }
      onSuccess();
    } catch (error) {
      console.error('Error saving course:', error);
      setErrors({ submit: error.response?.data?.message || 'Failed to save course' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <div style={styles.header}>
          <h2 style={styles.title}>
            {course ? 'Edit Course' : 'Add New Course'}
          </h2>
          <button onClick={onCancel} style={styles.closeBtn}>✕</button>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.row}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Course Name *</label>
              <input
                type="text"
                name="courseName"
                value={formData.courseName}
                onChange={handleChange}
                style={styles.input}
                placeholder="e.g., Introduction to Computer Science"
              />
              {errors.courseName && <span style={styles.error}>{errors.courseName}</span>}
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Course Code *</label>
              <input
                type="text"
                name="courseCode"
                value={formData.courseCode}
                onChange={handleChange}
                style={styles.input}
                placeholder="e.g., CS101"
              />
              {errors.courseCode && <span style={styles.error}>{errors.courseCode}</span>}
            </div>
          </div>

          <div style={styles.row}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Instructor</label>
              <input
                type="text"
                name="instructor"
                value={formData.instructor}
                onChange={handleChange}
                style={styles.input}
                placeholder="e.g., Dr. Smith"
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Credits</label>
              <input
                type="number"
                name="credits"
                value={formData.credits}
                onChange={handleChange}
                style={styles.input}
                placeholder="e.g., 3"
                min="0"
                max="10"
              />
            </div>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Days of Week</label>
            <div style={styles.daysContainer}>
              {DAYS_OF_WEEK.map(day => (
                <button
                  key={day}
                  type="button"
                  onClick={() => handleDayToggle(day)}
                  style={{
                    ...styles.dayBtn,
                    ...(formData.days.includes(day) ? styles.dayBtnActive : {})
                  }}
                >
                  {day.substring(0, 3)}
                </button>
              ))}
            </div>
          </div>

          <div style={styles.row}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Start Time</label>
              <input
                type="time"
                name="startTime"
                value={formData.startTime}
                onChange={handleChange}
                style={styles.input}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>End Time</label>
              <input
                type="time"
                name="endTime"
                value={formData.endTime}
                onChange={handleChange}
                style={styles.input}
              />
            </div>
          </div>

          <div style={styles.row}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Location</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                style={styles.input}
                placeholder="e.g., Room 101, Building A"
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Semester</label>
              <input
                type="text"
                name="semester"
                value={formData.semester}
                onChange={handleChange}
                style={styles.input}
                placeholder="e.g., Fall 2024"
              />
            </div>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Color</label>
            <input
              type="color"
              name="color"
              value={formData.color}
              onChange={handleChange}
              style={styles.colorInput}
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              style={styles.textarea}
              placeholder="Add any additional notes about this course..."
              rows="4"
            />
          </div>

          {errors.submit && (
            <div style={styles.submitError}>{errors.submit}</div>
          )}

          <div style={styles.actions}>
            <button
              type="button"
              onClick={onCancel}
              style={styles.cancelBtn}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              style={{
                ...styles.submitBtn,
                opacity: loading ? 0.7 : 1,
                cursor: loading ? 'not-allowed' : 'pointer'
              }}
            >
              {loading ? 'Saving...' : course ? 'Update Course' : 'Add Course'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const styles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: '20px',
  },
  modal: {
    background: 'white',
    borderRadius: '12px',
    maxWidth: '700px',
    width: '100%',
    maxHeight: '90vh',
    overflow: 'auto',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '20px',
    borderBottom: '1px solid #eee',
  },
  title: {
    margin: 0,
    fontSize: '24px',
    color: '#333',
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    fontSize: '24px',
    cursor: 'pointer',
    color: '#666',
  },
  form: {
    padding: '20px',
  },
  row: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '15px',
    marginBottom: '15px',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    marginBottom: '15px',
  },
  label: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#333',
  },
  input: {
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '6px',
    fontSize: '14px',
    outline: 'none',
  },
  textarea: {
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '6px',
    fontSize: '14px',
    outline: 'none',
    fontFamily: 'inherit',
    resize: 'vertical',
  },
  colorInput: {
    height: '40px',
    border: '1px solid #ddd',
    borderRadius: '6px',
    cursor: 'pointer',
  },
  daysContainer: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
  },
  dayBtn: {
    padding: '8px 12px',
    border: '1px solid #ddd',
    borderRadius: '6px',
    background: 'white',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500',
  },
  dayBtnActive: {
    background: '#667eea',
    color: 'white',
    borderColor: '#667eea',
  },
  error: {
    color: '#e74c3c',
    fontSize: '12px',
  },
  submitError: {
    background: '#fee',
    color: '#c33',
    padding: '12px',
    borderRadius: '6px',
    fontSize: '14px',
    marginBottom: '15px',
  },
  actions: {
    display: 'flex',
    gap: '10px',
    justifyContent: 'flex-end',
    marginTop: '20px',
  },
  cancelBtn: {
    padding: '10px 20px',
    background: '#eee',
    color: '#333',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: '600',
  },
  submitBtn: {
    padding: '10px 20px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    fontWeight: '600',
  },
};

export default CourseForm;
