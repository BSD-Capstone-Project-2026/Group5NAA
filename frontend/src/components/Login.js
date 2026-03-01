import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [step, setStep] = useState('login'); // 'login' | 'twofa'
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [twoFAData, setTwoFAData] = useState({ code: '', generatedCode: '', userId: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const { login, loginWithToken } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    if (!formData.password) newErrors.password = 'Password is required';
    return newErrors;
  };

  // Step 1: verify credentials, receive 2FA code
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    const result = await login(formData);
    setLoading(false);

    if (result.success && result.data.requiresTwoFactor) {
      setTwoFAData({
        code: '',
        generatedCode: result.data.twoFactorCode,
        userId: result.data.userId,
      });
      setStep('twofa');
    } else {
      setErrors({ submit: result.message || 'Login failed' });
    }
  };

  // Step 2: verify the 2FA code
  const handleTwoFASubmit = async (e) => {
    e.preventDefault();
    if (!twoFAData.code.trim()) {
      setErrors({ code: 'Please enter the code' });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('http://localhost:5001/api/auth/verify-2fa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: twoFAData.userId, code: twoFAData.code }),
      });
      const data = await response.json();

      if (data.success) {
        loginWithToken(data.data);
        navigate('/courses');
      } else {
        setErrors({ code: data.message || 'Invalid code' });
      }
    } catch (err) {
      setErrors({ code: 'Unable to connect to server.' });
    }
    setLoading(false);
  };

  if (step === 'twofa') {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <div style={styles.shieldIcon}>🔐</div>
          <h1 style={styles.title}>Two-Factor Authentication</h1>
          <p style={styles.subtitle}>Enter the code shown below to continue</p>

          <div style={styles.codeDisplay}>
            <p style={styles.codeLabel}>Your verification code:</p>
            <div style={styles.codeBox}>{twoFAData.generatedCode}</div>
            <p style={styles.codeExpiry}>⏱ This code expires in 5 minutes</p>
          </div>

          <form onSubmit={handleTwoFASubmit} style={styles.form}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Enter Code</label>
              <input
                type="text"
                maxLength={6}
                value={twoFAData.code}
                onChange={(e) => {
                  setTwoFAData(prev => ({ ...prev, code: e.target.value }));
                  if (errors.code) setErrors({});
                }}
                style={{ ...styles.input, textAlign: 'center', fontSize: '24px', letterSpacing: '8px', fontWeight: 'bold' }}
                placeholder="------"
                autoFocus
              />
              {errors.code && <span style={styles.error}>{errors.code}</span>}
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{ ...styles.button, opacity: loading ? 0.7 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}
            >
              {loading ? 'Verifying...' : 'Verify & Login'}
            </button>

            <p style={styles.footer}>
              <span style={styles.link} onClick={() => { setStep('login'); setErrors({}); }}>
                ← Back to Login
              </span>
            </p>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>Welcome Back</h1>
        <p style={styles.subtitle}>Login to access your courses</p>

        <form onSubmit={handleLoginSubmit} style={styles.form}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              style={styles.input}
              placeholder="Enter your email"
            />
            {errors.email && <span style={styles.error}>{errors.email}</span>}
          </div>

          <div style={styles.formGroup}>
            <div style={styles.passwordHeader}>
              <label style={styles.label}>Password</label>
              <Link to="/forgot-password" style={styles.forgotLink}>Forgot password?</Link>
            </div>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              style={styles.input}
              placeholder="Enter your password"
            />
            {errors.password && <span style={styles.error}>{errors.password}</span>}
          </div>

          {errors.submit && <div style={styles.submitError}>{errors.submit}</div>}

          <button
            type="submit"
            disabled={loading}
            style={{ ...styles.button, opacity: loading ? 0.7 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p style={styles.footer}>
          Don't have an account?{' '}
          <Link to="/register" style={styles.link}>Register here</Link>
        </p>
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    padding: '20px',
  },
  card: {
    background: 'white',
    borderRadius: '12px',
    padding: '40px',
    maxWidth: '450px',
    width: '100%',
    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)',
  },
  shieldIcon: {
    textAlign: 'center',
    fontSize: '48px',
    marginBottom: '12px',
  },
  title: {
    fontSize: '28px',
    fontWeight: 'bold',
    color: '#333',
    marginBottom: '8px',
    textAlign: 'center',
  },
  subtitle: {
    color: '#666',
    textAlign: 'center',
    marginBottom: '24px',
    fontSize: '14px',
  },
  codeDisplay: {
    background: '#f0f4ff',
    border: '2px dashed #667eea',
    borderRadius: '12px',
    padding: '20px',
    textAlign: 'center',
    marginBottom: '24px',
  },
  codeLabel: {
    fontSize: '13px',
    color: '#666',
    marginBottom: '8px',
  },
  codeBox: {
    fontSize: '36px',
    fontWeight: 'bold',
    letterSpacing: '10px',
    color: '#4f46e5',
    fontFamily: 'monospace',
  },
  codeExpiry: {
    fontSize: '12px',
    color: '#999',
    marginTop: '8px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  passwordHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: '14px',
    fontWeight: '500',
    color: '#333',
  },
  forgotLink: {
    fontSize: '13px',
    color: '#667eea',
    textDecoration: 'none',
    fontWeight: '500',
  },
  input: {
    padding: '12px',
    border: '1px solid #ddd',
    borderRadius: '8px',
    fontSize: '14px',
    outline: 'none',
  },
  error: {
    color: '#e74c3c',
    fontSize: '12px',
  },
  submitError: {
    background: '#fee',
    color: '#c33',
    padding: '12px',
    borderRadius: '8px',
    fontSize: '14px',
  },
  button: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    padding: '14px',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    marginTop: '10px',
  },
  footer: {
    textAlign: 'center',
    marginTop: '24px',
    color: '#666',
    fontSize: '14px',
  },
  link: {
    color: '#667eea',
    textDecoration: 'none',
    fontWeight: '600',
    cursor: 'pointer',
  },
};

export default Login;