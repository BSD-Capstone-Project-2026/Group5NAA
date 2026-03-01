import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Login from './components/Login';
import Register from './components/Register';
import CourseList from './components/CourseList';
<<<<<<< HEAD
import ForgotPassword from './components/forgotpassword';
=======
>>>>>>> 4b1cd1dfca1ee8ecd17f543ee5ac520242a2c98d

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Navigate to="/courses" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
<<<<<<< HEAD
          <Route path="/forgot-password" element={<ForgotPassword />} />
=======
>>>>>>> 4b1cd1dfca1ee8ecd17f543ee5ac520242a2c98d
          <Route
            path="/courses"
            element={
              <PrivateRoute>
                <CourseList />
              </PrivateRoute>
            }
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

<<<<<<< HEAD
export default App;
=======
export default App;
>>>>>>> 4b1cd1dfca1ee8ecd17f543ee5ac520242a2c98d
