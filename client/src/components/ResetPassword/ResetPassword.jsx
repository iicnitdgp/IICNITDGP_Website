
import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { Turnstile } from '@marsidev/react-turnstile';
import Api from '../../common/api';
import GradientText from '../../component/Core/TextStyle';
import styles from './styles/resetPassword.module.scss';

const ResetPassword = ({ isOpen, onClose }) => {
  const [step, setStep] = useState(1);

  const [formData, setFormData] = useState({
    email: '',
    otp: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Turnstile states
  const [captchaToken, setCaptchaToken] = useState(null);
  const [captchaKey, setCaptchaKey] = useState(0);

  const { user } = useSelector((state) => state.auth);

  React.useEffect(() => {
    if (user?.email && !formData.email) {
      setFormData(prev => ({
        ...prev,
        email: user.email
      }));
    }
  }, [user, formData.email]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    if (error) setError('');
  };

  // Reset CAPTCHA after every request or step change
  const resetCaptcha = () => {
    setCaptchaToken(null);
    setCaptchaKey(prev => prev + 1);
  };

  // Reusable CAPTCHA component
  const renderCaptcha = (action) => (
    <div className={styles.formGroup}>
      <Turnstile
        key={`${action}-${captchaKey}`}
        siteKey={import.meta.env.VITE_TURNSTILE_SITE_KEY}
        options={{
          action,
          theme: 'auto',
          size: 'normal'
        }}
        onSuccess={(token) => {
          setCaptchaToken(token);
          setError('');
        }}
        onExpire={() => setCaptchaToken(null)}
        onError={() => {
          setCaptchaToken(null);
          setError('CAPTCHA verification failed. Please try again.');
        }}
      />
    </div>
  );

  // STEP 1: SEND OTP
  const sendOTP = async (e) => {
    e.preventDefault();

    if (!formData.email) {
      setError('Email is required');
      return;
    }

    if (!captchaToken) {
      setError('Please complete the CAPTCHA verification');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(Api.ForgotPassword.url, {
        method: Api.ForgotPassword.method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: formData.email,
          turnstileToken: captchaToken
        })
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('OTP sent to your email successfully!');
        setStep(2);
      } else {
        setError(data.message || 'Failed to send OTP');
      }
    } catch (err) {
      setError('Network error. Please try again.');
      console.error('Send OTP error:', err);
    } finally {
      setLoading(false);
      resetCaptcha();
    }
  };

  // STEP 2: VERIFY OTP
  const verifyOTP = async (e) => {
    e.preventDefault();

    if (!formData.otp) {
      setError('OTP is required');
      return;
    }

    if (!captchaToken) {
      setError('Please complete the CAPTCHA verification');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(Api.VerifyOTP.url, {
        method: Api.VerifyOTP.method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: formData.email,
          otp: formData.otp,
          turnstileToken: captchaToken
        })
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('OTP verified successfully!');
        setStep(3);
      } else {
        setError(data.message || 'Invalid OTP');
      }
    } catch (err) {
      setError('Network error. Please try again.');
      console.error('Verify OTP error:', err);
    } finally {
      setLoading(false);
      resetCaptcha();
    }
  };

  // STEP 3: RESET PASSWORD
  const resetPassword = async (e) => {
    e.preventDefault();

    if (!formData.newPassword || !formData.confirmPassword) {
      setError('Both password fields are required');
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.newPassword.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    if (!captchaToken) {
      setError('Please complete the CAPTCHA verification');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(Api.ResetPassword.url, {
        method: Api.ResetPassword.method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: formData.email,
          otp: formData.otp,
          newPassword: formData.newPassword,
          turnstileToken: captchaToken
        })
      });

      const data = await response.json();

      if (data.success) {
        setSuccess(
          'Password reset successfully! You can now login with your new password.'
        );

        setTimeout(() => {
          handleClose();
        }, 2000);
      } else {
        setError(data.message || 'Failed to reset password');
      }
    } catch (err) {
      setError('Network error. Please try again.');
      console.error('Reset password error:', err);
    } finally {
      setLoading(false);
      resetCaptcha();
    }
  };

  // CLOSE MODAL
  const handleClose = () => {
    setStep(1);

    setFormData({
      email: user?.email || '',
      otp: '',
      newPassword: '',
      confirmPassword: ''
    });

    setError('');
    setSuccess('');
    setLoading(false);

    resetCaptcha();
    onClose();
  };

  // GO BACK
  const goBack = () => {
    if (step > 1) {
      setStep(step - 1);
      setError('');
      setSuccess('');
      resetCaptcha();
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>

        {/* HEADER */}
        <div className={styles.header}>
          <h2>
            <GradientText text="Reset Password" />
          </h2>

          <button
            className={styles.closeButton}
            onClick={handleClose}
          >
            ×
          </button>
        </div>

        <div className={styles.content}>

          {/* STEP INDICATOR */}
          <div className={styles.stepIndicator}>
            <div className={`${styles.step} ${step >= 1 ? styles.active : ''}`}>
              <span className={styles.stepNumber}>1</span>
              <span className={styles.stepText}>Send OTP</span>
            </div>

            <div className={`${styles.step} ${step >= 2 ? styles.active : ''}`}>
              <span className={styles.stepNumber}>2</span>
              <span className={styles.stepText}>Verify OTP</span>
            </div>

            <div className={`${styles.step} ${step >= 3 ? styles.active : ''}`}>
              <span className={styles.stepNumber}>3</span>
              <span className={styles.stepText}>New Password</span>
            </div>
          </div>

          {/* ERROR */}
          {error && (
            <div className={styles.error}>
              <p>{error}</p>
            </div>
          )}

          {/* SUCCESS */}
          {success && (
            <div className={styles.success}>
              <p>{success}</p>
            </div>
          )}

          {/* STEP 1: SEND OTP */}
          {step === 1 && (
            <form onSubmit={sendOTP} className={styles.form}>
              <div className={styles.formGroup}>
                <label htmlFor="email">Email Address</label>

                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Enter your email address"
                  required
                  disabled={!!user?.email}
                />

                {user?.email && (
                  <small className={styles.helpText}>
                    Using your registered email address
                  </small>
                )}
              </div>

              {renderCaptcha('forgot_password')}

              <button
                type="submit"
                className={styles.submitButton}
                disabled={loading || !captchaToken}
              >
                {loading ? 'Sending OTP...' : 'Send OTP'}
              </button>
            </form>
          )}

          {/* STEP 2: VERIFY OTP */}
          {step === 2 && (
            <form onSubmit={verifyOTP} className={styles.form}>
              <div className={styles.formGroup}>
                <label htmlFor="otp">Enter OTP</label>

                <input
                  type="text"
                  id="otp"
                  name="otp"
                  value={formData.otp}
                  onChange={handleInputChange}
                  placeholder="Enter 6-digit OTP"
                  maxLength="6"
                  required
                />

                <small className={styles.helpText}>
                  OTP sent to {formData.email}
                </small>
              </div>

              {renderCaptcha('verify_otp')}

              <div className={styles.buttonGroup}>
                <button
                  type="button"
                  className={styles.backButton}
                  onClick={goBack}
                  disabled={loading}
                >
                  Back
                </button>

                <button
                  type="submit"
                  className={styles.submitButton}
                  disabled={loading || !captchaToken}
                >
                  {loading ? 'Verifying...' : 'Verify OTP'}
                </button>
              </div>
            </form>
          )}

          {/* STEP 3: RESET PASSWORD */}
          {step === 3 && (
            <form onSubmit={resetPassword} className={styles.form}>
              <div className={styles.formGroup}>
                <label htmlFor="newPassword">New Password</label>

                <input
                  type="password"
                  id="newPassword"
                  name="newPassword"
                  value={formData.newPassword}
                  onChange={handleInputChange}
                  placeholder="Enter new password"
                  minLength="6"
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="confirmPassword">Confirm Password</label>

                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  placeholder="Confirm new password"
                  minLength="6"
                  required
                />
              </div>

              {renderCaptcha('reset_password')}

              <div className={styles.buttonGroup}>
                <button
                  type="button"
                  className={styles.backButton}
                  onClick={goBack}
                  disabled={loading}
                >
                  Back
                </button>

                <button
                  type="submit"
                  className={styles.submitButton}
                  disabled={loading || !captchaToken}
                >
                  {loading ? 'Resetting...' : 'Reset Password'}
                </button>
              </div>
            </form>
          )}

        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
