import React, { useState, useEffect } from 'react';
import './App.css';

const App = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    eventType: '',
    tickets: 1,
    agreeToTerms: false
  });

  const [validation, setValidation] = useState({
    fullName: { isValid: false, message: '' },
    email: { isValid: false, message: '', loading: false },
    phone: { isValid: false, message: '' },
    eventType: { isValid: false, message: '' },
    tickets: { isValid: true, message: '' },
    agreeToTerms: { isValid: false, message: '' }
  });

  const [submitted, setSubmitted] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');

  // Validation functions
  const validateFullName = (name) => {
    if (name.length < 2) return { isValid: false, message: 'Name must be at least 2 characters' };
    if (!/^[a-zA-Z\s]+$/.test(name)) return { isValid: false, message: 'Name can only contain letters and spaces' };
    return { isValid: true, message: '' };
  };

  const validateEmail = async (email) => {
    if (!email) return { isValid: false, message: 'Email is required' };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { isValid: false, message: 'Invalid email format' };
    
    // Simulate API validation
    setValidation(prev => ({ ...prev, email: { ...prev.email, loading: true } }));
    
    // Fake API call
    return new Promise(resolve => {
      setTimeout(() => {
        const isAvailable = !['taken@email.com', 'existing@email.com'].includes(email);
        const result = isAvailable 
          ? { isValid: true, message: '' }
          : { isValid: false, message: 'Email is already registered' };
        resolve(result);
      }, 1000);
    });
  };

  const validatePhone = (phone) => {
    if (!phone) return { isValid: false, message: 'Phone is required' };
    if (!/^\d{10}$/.test(phone)) return { isValid: false, message: 'Phone must be 10 digits' };
    return { isValid: true, message: '' };
  };

  const validateEventType = (type) => {
    return type 
      ? { isValid: true, message: '' }
      : { isValid: false, message: 'Please select an event type' };
  };

  const validateTickets = (tickets) => {
    if (tickets < 1 || tickets > 10) return { isValid: false, message: 'Tickets must be between 1-10' };
    return { isValid: true, message: '' };
  };

  const validateAgreeToTerms = (agree) => {
    return agree 
      ? { isValid: true, message: '' }
      : { isValid: false, message: 'You must agree to the terms' };
  };

  // Live validation effect
  useEffect(() => {
    const validateField = async (name, value) => {
      let result;
      
      switch (name) {
        case 'fullName':
          result = validateFullName(value);
          break;
        case 'email':
          result = await validateEmail(value);
          break;
        case 'phone':
          result = validatePhone(value);
          break;
        case 'eventType':
          result = validateEventType(value);
          break;
        case 'tickets':
          result = validateTickets(value);
          break;
        case 'agreeToTerms':
          result = validateAgreeToTerms(value);
          break;
        default:
          return;
      }

      setValidation(prev => ({
        ...prev,
        [name]: { ...result, loading: name === 'email' ? false : prev[name].loading }
      }));
    };

    Object.keys(formData).forEach(key => {
      if (formData[key] !== '' && (key !== 'agreeToTerms' || formData[key])) {
        validateField(key, formData[key]);
      }
    });
  }, [formData]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleTicketChange = (change) => {
    setFormData(prev => ({
      ...prev,
      tickets: Math.max(1, Math.min(10, prev.tickets + change))
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Final validation check
    const allValid = Object.values(validation).every(field => field.isValid);
    if (!allValid) return;

    try {
      // Simulate API call
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setSubmitMessage(`Thank you, ${formData.fullName}! Your registration for ${formData.eventType} was successful.`);
        setSubmitted(true);
      }
    } catch (error) {
      setSubmitMessage('Registration failed. Please try again.');
    }
  };

  const handleReset = () => {
    setFormData({
      fullName: '',
      email: '',
      phone: '',
      eventType: '',
      tickets: 1,
      agreeToTerms: false
    });
    setValidation({
      fullName: { isValid: false, message: '' },
      email: { isValid: false, message: '', loading: false },
      phone: { isValid: false, message: '' },
      eventType: { isValid: false, message: '' },
      tickets: { isValid: true, message: '' },
      agreeToTerms: { isValid: false, message: '' }
    });
    setSubmitted(false);
    setSubmitMessage('');
  };

  // Calculate form progress
  const validFields = Object.values(validation).filter(field => field.isValid).length;
  const totalFields = Object.keys(validation).length;
  const progress = Math.round((validFields / totalFields) * 100);

  const isSubmitDisabled = !Object.values(validation).every(field => field.isValid);

  if (submitted) {
    return (
      <div className="app">
        <div className="thank-you-container">
          <div className="success-message">
            <h2>🎉 Registration Successful!</h2>
            <p>{submitMessage}</p>
            <button onClick={handleReset} className="reset-btn">
              Register Another Person
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="registration-container">
        <h1>Event Registration</h1>
        
        {/* Progress Indicator */}
        <div className="progress-section">
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <div className="progress-text">
            {validFields} of {totalFields} fields valid ({progress}%)
          </div>
        </div>

        <form onSubmit={handleSubmit} className="registration-form">
          {/* Full Name */}
          <div className="form-group">
            <label htmlFor="fullName">Full Name *</label>
            <input
              type="text"
              id="fullName"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              className={`form-input ${formData.fullName ? (validation.fullName.isValid ? 'valid' : 'invalid') : ''}`}
              placeholder="Enter your full name"
            />
            {validation.fullName.message && (
              <span className="error-message">{validation.fullName.message}</span>
            )}
          </div>

          {/* Email */}
          <div className="form-group">
            <label htmlFor="email">Email *</label>
            <div className="input-with-loader">
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={`form-input ${formData.email ? (validation.email.isValid ? 'valid' : 'invalid') : ''}`}
                placeholder="Enter your email"
              />
              {validation.email.loading && <div className="loader"></div>}
            </div>
            {validation.email.message && (
              <span className="error-message">{validation.email.message}</span>
            )}
          </div>

          {/* Phone */}
          <div className="form-group">
            <label htmlFor="phone">Phone *</label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className={`form-input ${formData.phone ? (validation.phone.isValid ? 'valid' : 'invalid') : ''}`}
              placeholder="Enter 10-digit phone number"
            />
            {validation.phone.message && (
              <span className="error-message">{validation.phone.message}</span>
            )}
          </div>

          {/* Event Type */}
          <div className="form-group">
            <label htmlFor="eventType">Event Type *</label>
            <select
              id="eventType"
              name="eventType"
              value={formData.eventType}
              onChange={handleChange}
              className={`form-input ${formData.eventType ? (validation.eventType.isValid ? 'valid' : 'invalid') : ''}`}
            >
              <option value="">Select an event type</option>
              <option value="conference">Conference</option>
              <option value="workshop">Workshop</option>
              <option value="seminar">Seminar</option>
              <option value="networking">Networking Event</option>
            </select>
            {validation.eventType.message && (
              <span className="error-message">{validation.eventType.message}</span>
            )}
          </div>

          {/* Number of Tickets */}
          <div className="form-group">
            <label htmlFor="tickets">Number of Tickets</label>
            <div className="ticket-counter">
              <button 
                type="button" 
                onClick={() => handleTicketChange(-1)}
                className="counter-btn"
                disabled={formData.tickets <= 1}
              >
                -
              </button>
              <span className="ticket-count">{formData.tickets}</span>
              <button 
                type="button" 
                onClick={() => handleTicketChange(1)}
                className="counter-btn"
                disabled={formData.tickets >= 10}
              >
                +
              </button>
            </div>
            {validation.tickets.message && (
              <span className="error-message">{validation.tickets.message}</span>
            )}
          </div>

          {/* Terms Agreement */}
          <div className="form-group checkbox-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="agreeToTerms"
                checked={formData.agreeToTerms}
                onChange={handleChange}
                className={validation.agreeToTerms.isValid ? 'valid' : 'invalid'}
              />
              <span>I agree to the terms and conditions *</span>
            </label>
            {validation.agreeToTerms.message && (
              <span className="error-message">{validation.agreeToTerms.message}</span>
            )}
          </div>

          {/* Form Actions */}
          <div className="form-actions">
            <button 
              type="submit" 
              className="submit-btn"
              disabled={isSubmitDisabled}
            >
              Register for Event
            </button>
            <button 
              type="button" 
              onClick={handleReset}
              className="clear-btn"
            >
              Clear Form
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default App;