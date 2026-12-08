import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Icon } from '../components/icons/Icon';
import { radius, shadow } from '../theme/tokens';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const login = useAppStore((s) => s.login);
  const addToast = useAppStore((s) => s.addToast);

  const [email, setEmail] = useState('alex@delulustudio.co');
  const [password, setPassword] = useState('••••••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [cookieDismissed, setCookieDismissed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login(email);
    addToast('Welcome back to MonoDesk', 'success');
    navigate('/today');
  };

  return (
    <div
      style={{
        position: 'relative',
        width: '100vw',
        height: '100vh',
        overflow: 'hidden',
        background:
          'radial-gradient(circle at 72% 45%, #FF3CFE 0%, rgba(255,60,254,0.35) 24%, transparent 52%), linear-gradient(135deg, #0D1B4C 0%, #1C64F5 55%, #4361FF 100%)',
      }}
    >
      {/* Geometric grid overlay */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          pointerEvents: 'none',
        }}
      />

      {/* Decorative paper-plane / sphere accent */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          right: '14%',
          top: '22%',
          width: 340,
          height: 340,
          borderRadius: '50%',
          background: 'radial-gradient(circle at 30% 30%, #FF82FE 0%, #FF3CFE 45%, #1C64F5 100%)',
          opacity: 0.75,
          filter: 'blur(2px)',
          pointerEvents: 'none',
        }}
      />

      {/* Floating Login Card */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          marginLeft: 'clamp(16px, 4vw, 48px)',
          marginTop: 'clamp(24px, 10vh, 110px)',
          width: 'calc(100% - 32px)',
          maxWidth: 336,
          backgroundColor: '#F5F6F6',
          color: '#161616',
          borderRadius: radius.lg,
          padding: 24,
          boxShadow: shadow.modal,
        }}
      >
        {/* Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
          <span
            style={{
              width: 24,
              height: 24,
              borderRadius: 7,
              backgroundColor: '#1C64F5',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              fontSize: 13,
              fontWeight: 700,
            }}
          >
            M
          </span>
          <span style={{ fontSize: 18, fontWeight: 600, letterSpacing: '-0.02em', color: '#161616' }}>
            MonoDesk
          </span>
        </div>

        <h1 style={{ fontSize: 20, lineHeight: '26px', fontWeight: 600, margin: '0 0 18px', color: '#161616' }}>
          Login to your account
        </h1>

        <button
          type="button"
          onClick={handleSubmit}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            width: '100%',
            height: 44,
            borderRadius: 7,
            backgroundColor: '#FFFFFF',
            border: '1px solid #DBDFE2',
            color: '#161616',
            fontSize: 13.33,
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          <span style={{ fontWeight: 700, color: '#1C64F5' }}>G</span>
          Login with Google
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '16px 0' }}>
          <div style={{ flex: 1, height: 1, backgroundColor: '#DBDFE2' }} />
          <span style={{ fontSize: 11, color: '#737373', fontWeight: 500 }}>or continue with</span>
          <div style={{ flex: 1, height: 1, backgroundColor: '#DBDFE2' }} />
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            required
            style={{ backgroundColor: '#FFFFFF', color: '#161616' }}
          />
          <Input
            label="Password"
            labelRight={
              <button
                type="button"
                onClick={() => addToast('Password reset link sent to your email')}
                style={{
                  border: 'none',
                  background: 'none',
                  padding: 0,
                  color: '#1C64F5',
                  fontSize: 11,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Forgot password?
              </button>
            }
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
            rightAffordance={
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((s) => !s)}
                style={{
                  border: 'none',
                  background: 'none',
                  padding: 0,
                  display: 'flex',
                  cursor: 'pointer',
                  color: '#737373',
                }}
              >
                <Icon name={showPassword ? 'EyeOff' : 'Eye'} size={16} />
              </button>
            }
          />

          <Button type="submit" fullWidth trailingChevron style={{ marginTop: 4, backgroundColor: '#161616', color: '#FFFFFF' }}>
            Login
          </Button>
        </form>

        <p style={{ fontSize: 11, lineHeight: '15px', color: '#737373', margin: '14px 0 10px' }}>
          By continuing, you confirm you are 18 or over and agree to our Privacy Policy and User Terms.
        </p>

        <div style={{ fontSize: 12, color: '#515151' }}>
          Don&apos;t have an account?{' '}
          <button
            type="button"
            onClick={handleSubmit}
            style={{
              border: 'none',
              background: 'none',
              padding: 0,
              color: '#1C64F5',
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Create account
          </button>
        </div>
      </div>

      {/* Cookie Banner */}
      {!cookieDismissed && (
        <div
          style={{
            position: 'fixed',
            bottom: 16,
            left: 16,
            right: 16,
            zIndex: 20,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            padding: '12px 18px',
            borderRadius: radius.xl,
            backgroundColor: 'rgba(22, 22, 22, 0.84)',
            backdropFilter: 'blur(10px)',
            color: '#FFFFFF',
          }}
        >
          <p style={{ fontSize: 11, lineHeight: '16px', margin: 0, maxWidth: 640, color: 'rgba(255,255,255,0.88)' }}>
            We use necessary cookies to make our site work. We&apos;d also like to set analytics cookies to help us improve your workspace experience.
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setCookieDismissed(true)}
              style={{
                height: 38,
                padding: '0 16px',
                borderRadius: radius.pill,
                border: 'none',
                backgroundColor: '#FFFFFF',
                color: '#161616',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Accept All
            </button>
            <button
              type="button"
              onClick={() => setCookieDismissed(true)}
              style={{
                height: 38,
                padding: '0 16px',
                borderRadius: radius.pill,
                border: '1px solid rgba(255,255,255,0.2)',
                backgroundColor: '#161616',
                color: '#FFFFFF',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Manage Preferences
            </button>
            <button
              type="button"
              onClick={() => setCookieDismissed(true)}
              style={{
                height: 38,
                padding: '0 16px',
                borderRadius: radius.pill,
                border: 'none',
                backgroundColor: '#FFFFFF',
                color: '#161616',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Decline All
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
