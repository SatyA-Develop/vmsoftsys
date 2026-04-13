'use client';

import { useState, useRef, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Webcam from 'react-webcam';
import { LuMail, LuUser, LuShieldCheck, LuArrowRight, LuCircleCheck, LuCamera, LuRefreshCw, LuSmartphone } from 'react-icons/lu';
import { assetUrl } from '@/lib/paths';
import SEO from '@/components/SEO';
import { requestApproval, sendOTP, validateSecurityCode } from '@/lib/wordpress';
import PasswordInput from '@/components/ui/PasswordInput';
import styles from '../login/page.module.css';

export default function RegisterPage() {
  const [step, setStep] = useState(1); // 1: Info, 2: Face Capture, 3: Success
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const [confirmPassword, setConfirmPassword] = useState('');
  const [faceImage, setFaceImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [requestedRoles, setRequestedRoles] = useState<string[]>(['employee']);
  const [secretCode, setSecretCode] = useState('');

  const webcamRef = useRef<Webcam>(null);

  const handleRoleChange = (role: string) => {
    setRequestedRoles(prev => 
      prev.includes(role) 
        ? prev.filter(r => r !== role) 
        : [...prev, role]
    );
  };

  const capture = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (imageSrc) {
      setFaceImage(imageSrc);
    }
  }, [webcamRef]);

  const handleInfoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (requestedRoles.length === 0) {
      setError('Please select at least one role.');
      return;
    }

    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    
    setLoading(true);
    setError('');

    try {
      // Validate Security Code before proceeding
      const res = await validateSecurityCode(secretCode);
      if (!res.success) {
        throw new Error(res.message || 'Invalid security code');
      }
      
      // Skip OTP, go directly to face capture
      setStep(2);
    } catch (err: any) {
      setError(err.message || 'Error proceeding to next step.');
    } finally {
      setLoading(false);
    }
  };

  const handleFinalSubmit = async () => {
    if (!faceImage) {
      setError('Please capture your face photo to proceed.');
      return;
    }
    
    setLoading(true);
    setError('');

    try {
      await requestApproval({ 
        email, 
        name, 
        username,
        face_image: faceImage, 
        role: requestedRoles.join(','), 
        secret_code: secretCode,
        password,
        otp: 'SKIP_OTP' // Sending a dummy OTP value as backend might expect it, though we'll update backend to ignore it.
      });

      setStep(3);
    } catch (err: any) {
      setError(err.message || 'Failed to submit registration request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SEO 
        title="Register - VM Softsys"
        description="Register for an account at VM Softsys. Requires face verification and admin approval."
      />

      <div className={styles.container}>
        <div className={styles.loginCard}>
          <div className={styles.header}>
            <Link href="/">
              <Image src={assetUrl("/logo.png")} alt="VM Softsys" width={180} height={50} className={styles.logo} />
            </Link>
            <h1>{step === 3 ? 'Request Received' : 'Create Account'}</h1>
            <p>
              {step === 1 && 'Enter your details to request access'}
              {step === 2 && 'Register your face for verification'}
              {step === 3 && 'Your request is pending admin approval'}
            </p>
          </div>

          {error && <div style={{ color: '#ef4444', background: 'rgba(239, 68, 68, 0.1)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', fontSize: '0.9rem', fontWeight: 600 }}>{error}</div>}

          {step === 1 && (
            <form className={styles.form} onSubmit={handleInfoSubmit}>
              <div className={styles.inputGroup}>
                <label htmlFor="name">Full Name</label>
                <div className={styles.inputWrapper}>
                  <LuUser size={20} className={styles.icon} />
                  <input 
                    type="text" 
                    id="name" 
                    placeholder="John Doe" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required 
                  />
                </div>
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="email">Email Address</label>
                <div className={styles.inputWrapper}>
                  <LuMail size={20} className={styles.icon} />
                  <input 
                    type="email" 
                    id="email" 
                    placeholder="name@company.com" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required 
                  />
                </div>
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="username">Username (Optional)</label>
                <div className={styles.inputWrapper}>
                  <LuUser size={20} className={styles.icon} />
                  <input 
                    type="text" 
                    id="username" 
                    placeholder="Choose a username" 
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                </div>
              </div>


              <div className={styles.inputGroup}>
                <label htmlFor="password">Password</label>
                <PasswordInput 
                  id="password" 
                  placeholder="Create a password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required 
                  icon={<LuShieldCheck size={20} />}
                />
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="confirmPassword">Confirm Password</label>
                <PasswordInput 
                  id="confirmPassword" 
                  placeholder="Confirm password" 
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required 
                  icon={<LuShieldCheck size={20} />}
                />
              </div>


              <div className={styles.inputGroup}>
                <label style={{ marginBottom: '1rem', display: 'block' }}>Identify Your Roles</label>
                <div className={styles.roleGrid}>
                  {['employee', 'administrator'].map((role) => (
                    <div 
                      key={role}
                      onClick={() => handleRoleChange(role)}
                      style={{ 
                        padding: '0.875rem 1rem', 
                        borderRadius: 'var(--radius-lg)', 
                        background: requestedRoles.includes(role) ? 'rgba(31, 136, 201, 0.15)' : 'var(--bg-tertiary)',
                        border: `1px solid ${requestedRoles.includes(role) ? 'var(--primary-blue)' : 'var(--border)'}`,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        transition: 'all 0.2s ease',
                        userSelect: 'none'
                      }}
                    >
                      <div style={{ 
                        width: '20px', 
                        height: '20px', 
                        borderRadius: '6px', 
                        border: '2px solid var(--primary-blue)',
                        background: requestedRoles.includes(role) ? 'var(--primary-blue)' : 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.2s'
                      }}>
                        {requestedRoles.includes(role) && <LuCircleCheck size={12} color="white" />}
                      </div>
                      <span style={{ 
                        fontSize: '0.9rem', 
                        textTransform: 'capitalize', 
                        fontWeight: requestedRoles.includes(role) ? 600 : 400,
                        color: requestedRoles.includes(role) ? 'var(--primary-blue)' : 'var(--text-secondary)'
                      }}>
                        {role}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="secret">Security Code (Get from Administrator)</label>
                <div className={styles.inputWrapper}>
                  <LuShieldCheck size={20} className={styles.icon} />
                  <input 
                    type="text" 
                    id="secret" 
                    placeholder="Enter 5-digit security code" 
                    value={secretCode}
                    onChange={(e) => setSecretCode(e.target.value)}
                    required 
                  />
                </div>
              </div>

            <button type="submit" className="btn-brand btn-large" disabled={loading}>
                {loading ? 'Processing...' : 'Proceed to Face Capture'}
                <LuArrowRight size={20} />
              </button>
            </form>
          )}



          {step === 2 && (
            <div className={styles.form} style={{ textAlign: 'center' }}>
              <div style={{ 
                position: 'relative', 
                width: '100%', 
                aspectRatio: '4/3', 
                borderRadius: 'var(--radius-md)', 
                overflow: 'hidden',
                background: '#000',
                marginBottom: '1.5rem',
                border: '1px solid var(--glass-border)'
              }}>
                {!faceImage ? (
                  <Webcam
                    audio={false}
                    ref={webcamRef}
                    screenshotFormat="image/jpeg"
                    videoConstraints={{ facingMode: "user" }}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <img src={faceImage} alt="Captured face" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                )}
                
                <div style={{ 
                  position: 'absolute', 
                  bottom: '1rem', 
                  left: '50%', 
                  transform: 'translateX(-50%)',
                  zIndex: 10
                }}>
                  {!faceImage ? (
                    <button 
                      type="button" 
                      onClick={capture}
                      className="btn-brand"
                      style={{ 
                        borderRadius: '50%', 
                        width: '60px', 
                        height: '60px', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        padding: 0,
                        boxShadow: '0 4px 12px rgba(0,0,0,0.5)'
                      }}
                    >
                      <LuCamera size={28} />
                    </button>
                  ) : (
                    <button 
                      type="button" 
                      onClick={() => setFaceImage(null)}
                      style={{ 
                        background: 'rgba(0,0,0,0.6)', 
                        backdropFilter: 'blur(4px)',
                        border: '1px solid rgba(255,255,255,0.2)',
                        color: 'white',
                        padding: '0.5rem 1rem',
                        borderRadius: 'var(--radius-md)',
                        fontSize: '0.8rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        cursor: 'pointer'
                      }}
                    >
                      <LuRefreshCw size={16} /> Retake
                    </button>
                  )}
                </div>
              </div>

              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: 1.5 }}>
                {!faceImage 
                  ? "Position your face in the center of the frame and click the camera icon. This will be used as your profile photo." 
                  : "Great! Review your photo and click the button below to submit your registration."}
              </p>

              <button 
                type="button" 
                className="btn-brand btn-large" 
                disabled={loading || !faceImage}
                onClick={handleFinalSubmit}
              >
                {loading ? 'Submitting...' : 'Complete Registration'}
                <LuShieldCheck size={20} />
              </button>
              
              <button 
                type="button" 
                style={{ background: 'transparent', border: 'none', color: 'var(--primary-blue)', fontWeight: 600, cursor: 'pointer', marginTop: '1rem' }}
                onClick={() => setStep(1)}
              >
                Back to Details
              </button>
            </div>
          )}

          {step === 3 && (
            <div style={{ textAlign: 'center', padding: '1rem 0' }}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem' }}>
                <LuCircleCheck size={64} color="#008C46" />
              </div>
              <p style={{ marginBottom: '2rem', lineHeight: 1.6 }}>
                Thank you! Your registration request with face data has been received. Our administrators will review your profile and you will receive an email once approved.
              </p>
              <Link href="/login" className="btn-brand btn-large" style={{ display: 'flex', width: '100%', justifyContent: 'center' }}>
                Back to Login
              </Link>
            </div>
          )}

          <div className={styles.footer}>
            <p>Already have an account? <Link href="/login">Sign In</Link></p>
          </div>
        </div>
      </div>
    </>
  );
}

