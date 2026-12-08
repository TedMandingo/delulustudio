import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { FeatureGatePanel } from '../components/ui/FeedbackStates';
import { typography } from '../theme/typography';

export const ResearchPage: React.FC = () => {
  const enabled = useAppStore((s) => s.features.research);
  const toggleFeature = useAppStore((s) => s.toggleFeature);
  const reports = useAppStore((s) => s.researchReports).filter((r) => !r.archived);
  const addReport = useAppStore((s) => s.addResearchReport);

  const [businessName, setBusinessName] = useState('');
  const [url, setUrl] = useState('');

  if (!enabled) {
    return (
      <FeatureGatePanel
        featureName="Client Researcher"
        description="Turn any business name and website link into a structured brand, market, and competitor report."
        onEnable={() => toggleFeature('research')}
      />
    );
  }

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessName.trim() || !url.trim()) return;
    addReport(businessName.trim(), url.trim());
    setBusinessName('');
    setUrl('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <header>
        <p style={{ ...typography.caption, margin: '0 0 6px' }}>Brand, market &amp; competitor intelligence</p>
        <h1 style={{ ...typography.h1, margin: 0 }}>Research</h1>
      </header>

      <Card>
        <form
          onSubmit={handleGenerate}
          style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, alignItems: 'end' }}
        >
          <Input
            label="Business name"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="e.g. Aesop"
            required
          />
          <Input
            label="Website link"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://aesop.com"
            required
          />
          <Button type="submit" leadingIcon="Sparkles">
            Generate report
          </Button>
        </form>
      </Card>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
        {reports.map((rep) => (
          <Card key={rep.id} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h3 style={{ ...typography.h3, margin: 0 }}>{rep.businessName}</h3>
              <span style={{ ...typography.monoXs, color: 'var(--type-40)' }}>{rep.createdAt}</span>
            </div>
            <span style={{ ...typography.caption, color: 'var(--blue-ribbon)' }}>{rep.url}</span>
            <div>
              <div style={{ ...typography.labelSmall, marginBottom: 4 }}>Brand</div>
              <p style={{ ...typography.bodySmall, color: 'var(--type-60)', margin: 0 }}>{rep.brandSummary}</p>
            </div>
            <div>
              <div style={{ ...typography.labelSmall, marginBottom: 4 }}>Market</div>
              <p style={{ ...typography.bodySmall, color: 'var(--type-60)', margin: 0 }}>{rep.marketSummary}</p>
            </div>
            <div>
              <div style={{ ...typography.labelSmall, marginBottom: 6 }}>Competitors</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {rep.competitors.map((comp) => (
                  <Badge key={comp} tone="neutral">
                    {comp}
                  </Badge>
                ))}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
