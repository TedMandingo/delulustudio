import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { typography } from '../theme/typography';

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <Card style={{ textAlign: 'center', padding: '64px 24px', maxWidth: 480, margin: '48px auto' }}>
      <div style={{ fontSize: 42, fontWeight: 700, letterSpacing: '-0.04em', color: 'var(--blue-ribbon)' }}>
        404
      </div>
      <h2 style={{ ...typography.h2, margin: '8px 0 8px' }}>Whoopsies nothing to see here</h2>
      <p style={{ ...typography.bodyMedium, color: 'var(--type-60)', margin: '0 0 20px' }}>
        The page you&apos;re looking for doesn&apos;t exist or was moved.
      </p>
      <Button onClick={() => navigate('/dashboard')}>Home</Button>
    </Card>
  );
};
