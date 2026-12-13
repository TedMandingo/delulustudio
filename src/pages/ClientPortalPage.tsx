import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input, Textarea } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { IconButton } from '../components/ui/IconButton';
import { Icon } from '../components/icons/Icon';
import { radius } from '../theme/tokens';
import { typography } from '../theme/typography';

const REQUEST_TEMPLATES = [
  'Brand assets',
  'Copy and content',
  'Login or access details',
  'Project brief',
  'Feedback or approval',
];

export const ClientPortalPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();

  const portals = useAppStore((s) => s.clientPortals);
  const clients = useAppStore((s) => s.clients);
  const projects = useAppStore((s) => s.projects);
  const branding = useAppStore((s) => s.branding);

  const updatePortal = useAppStore((s) => s.updatePortal);
  const updateMilestone = useAppStore((s) => s.updatePortalMilestone);
  const addPortalDeliverable = useAppStore((s) => s.addPortalDeliverable);
  const updateDeliverableStatus = useAppStore((s) => s.updatePortalDeliverableStatus);
  const addPortalRequest = useAppStore((s) => s.addPortalRequest);
  const submitPortalRequest = useAppStore((s) => s.submitPortalRequest);
  const addFeedback = useAppStore((s) => s.addPortalFeedback);
  const addProposal = useAppStore((s) => s.addProposal);
  const addToast = useAppStore((s) => s.addToast);

  const portal = portals.find((p) => p.slug === slug) ?? portals[0];
  const client = clients.find((c) => c.id === portal?.clientId);
  const project = projects.find((p) => p.id === portal?.projectId);

  const [mode, setMode] = useState<'client' | 'setup'>('client');
  const [clientTab, setClientTab] = useState<'Dashboard' | 'Project Plan' | 'Action Items' | 'Messages'>('Dashboard');
  const [setupTab, setSetupTab] = useState<'Project plan' | 'Scope' | 'Deliverables' | 'Requests' | 'Layout'>('Project plan');
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');

  // Forms & modals
  const [comment, setComment] = useState('');
  const [requestReply, setRequestReply] = useState<Record<string, string>>({});
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [emailTo, setEmailTo] = useState(client?.contactEmail ?? '');
  const [askProposalOpen, setAskProposalOpen] = useState(false);
  const [askNeed, setAskNeed] = useState('');
  const [askBudget, setAskBudget] = useState('');

  // Setup forms
  const [newMilestone, setNewMilestone] = useState('');
  const [newScopeInc, setNewScopeInc] = useState('');
  const [newScopeExc, setNewScopeExc] = useState('');
  const [delivModalOpen, setDelivModalOpen] = useState(false);
  const [delivName, setDelivName] = useState('');
  const [delivUrl, setDelivUrl] = useState('');
  const [delivDue, setDelivDue] = useState('2026-12-20');
  const [delivComment, setDelivComment] = useState('');
  const [delivApproval, setDelivApproval] = useState(true);

  const [reqModalOpen, setReqModalOpen] = useState(false);
  const [reqTitle, setReqTitle] = useState('');
  const [reqDesc, setReqDesc] = useState('');
  const [reqDue, setReqDue] = useState('2026-12-18');

  if (!portal) return null;

  const milestones = portal.milestones ?? [];
  const deliverables = portal.deliverables ?? [];
  const requests = portal.requests ?? [];
  const scopeIncluded = portal.scopeIncluded ?? [];
  const scopeExcluded = portal.scopeExcluded ?? [];
  const layoutSections = portal.layoutSections ?? [
    { id: 'milestones', label: 'Milestones', visible: true },
    { id: 'scope', label: 'Scope', visible: true },
    { id: 'deliverables', label: 'Deliverables', visible: true },
    { id: 'requests', label: 'Requests', visible: true },
    { id: 'files', label: 'Shared files', visible: true },
  ];
  const feedback = portal.feedback ?? [];

  const portalUrl = `${window.location.origin}/client-portal/${portal.slug}`;
  const currentPhase =
    milestones.find((m) => m.status === 'Pending')?.title ??
    milestones[milestones.length - 1]?.title ??
    'Brief';
  const waitingCount =
    deliverables.filter((d) => d.requiresApproval && d.status === 'Pending').length +
    requests.filter((r) => r.status === 'Pending').length;
  const approvedMilestones = milestones.filter((m) => m.status === 'Approved').length;

  const isSectionVisible = (id: string) =>
    layoutSections.find((s) => s.id === id)?.visible ?? true;

  const moveLayoutSection = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= layoutSections.length) return;
    const copy = [...layoutSections];
    const [moved] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, moved);
    updatePortal(portal.id, { layoutSections: copy });
  };

  const handleComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    addFeedback(portal.id, client?.contactName ?? 'Client', comment.trim());
    setComment('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Top Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Button variant="ghost" size="sm" leadingIcon="ArrowLeft" onClick={() => navigate('/client-portal')}>
            Client Portals
          </Button>
          <Badge tone={portal.status === 'Live' ? 'green' : 'neutral'}>{portal.status}</Badge>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <div style={{ display: 'inline-flex', padding: 3, borderRadius: radius.xs, backgroundColor: 'var(--surface-white)', gap: 2 }}>
            <button
              type="button"
              onClick={() => setMode('client')}
              style={{
                height: 30,
                padding: '0 12px',
                borderRadius: 6,
                border: 'none',
                backgroundColor: mode === 'client' ? 'var(--surface-tint)' : 'transparent',
                color: 'var(--type)',
                fontSize: 12.5,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Client View
            </button>
            <button
              type="button"
              onClick={() => setMode('setup')}
              style={{
                height: 30,
                padding: '0 12px',
                borderRadius: 6,
                border: 'none',
                backgroundColor: mode === 'setup' ? 'var(--surface-tint)' : 'transparent',
                color: 'var(--type)',
                fontSize: 12.5,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Portal Setup
            </button>
          </div>

          {mode === 'client' && (
            <div style={{ display: 'inline-flex', padding: 3, borderRadius: radius.xs, backgroundColor: 'var(--surface-white)', gap: 2 }}>
              <button
                type="button"
                onClick={() => setPreviewDevice('desktop')}
                style={{
                  height: 30,
                  padding: '0 10px',
                  borderRadius: 6,
                  border: 'none',
                  backgroundColor: previewDevice === 'desktop' ? 'var(--surface-tint)' : 'transparent',
                  color: 'var(--type)',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Desktop
              </button>
              <button
                type="button"
                onClick={() => setPreviewDevice('mobile')}
                style={{
                  height: 30,
                  padding: '0 10px',
                  borderRadius: 6,
                  border: 'none',
                  backgroundColor: previewDevice === 'mobile' ? 'var(--surface-tint)' : 'transparent',
                  color: 'var(--type)',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Mobile
              </button>
            </div>
          )}

          <Button size="sm" leadingIcon="Send" onClick={() => setShareModalOpen(true)}>
            Share client portal
          </Button>
        </div>
      </div>

      {/* MODE 1: CLIENT-FACING PORTAL VIEW */}
      {mode === 'client' ? (
        <div
          style={{
            maxWidth: previewDevice === 'mobile' ? 400 : 1040,
            margin: '0 auto',
            width: '100%',
            display: 'grid',
            gridTemplateColumns: previewDevice === 'mobile' ? '1fr' : '210px 1fr',
            gap: 20,
            alignItems: 'start',
          }}
        >
          {/* Portal Sidebar */}
          <Card padding={10} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div style={{ padding: '6px 10px 10px', borderBottom: '1px solid var(--hairline)', marginBottom: 6 }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--type-40)' }}>
                {branding.logoText} × {client?.name}
              </div>
              <div style={{ ...typography.h4, marginTop: 2 }}>{project?.name}</div>
            </div>
            {(['Dashboard', 'Project Plan', 'Action Items', 'Messages'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setClientTab(tab)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 10px',
                  borderRadius: radius.xs,
                  border: 'none',
                  backgroundColor: clientTab === tab ? 'var(--active-nav-bg)' : 'transparent',
                  color: clientTab === tab ? 'var(--blue-ribbon)' : 'var(--type)',
                  fontSize: 13,
                  fontWeight: clientTab === tab ? 600 : 500,
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <span>{tab}</span>
                {tab === 'Action Items' && waitingCount > 0 && (
                  <Badge tone="orange">{waitingCount}</Badge>
                )}
              </button>
            ))}
          </Card>

          {/* Portal Main Content */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Top Client Header */}
            <Card
              padding={24}
              style={{
                backgroundColor: branding.brandColor,
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 14,
              }}
            >
              <div>
                <div style={{ fontSize: 11, fontWeight: 600, opacity: 0.85, marginBottom: 4 }}>
                  Viewing as {client?.name ?? 'Client'}
                </div>
                <h1 style={{ ...typography.h2, color: '#FFFFFF', margin: 0 }}>{project?.name}</h1>
                <p style={{ ...typography.bodySmall, color: 'rgba(255,255,255,0.9)', margin: '6px 0 0' }}>
                  {portal.welcomeNote}
                </p>
              </div>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setAskProposalOpen(true)}
                style={{ backgroundColor: '#FFFFFF', color: '#161616', borderColor: 'transparent' }}
              >
                Ask for a proposal
              </Button>
            </Card>

            {clientTab === 'Dashboard' && (
              <>
                {/* 3 Summary Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
                  <Card padding={16}>
                    <span style={{ ...typography.caption }}>Current phase</span>
                    <div style={{ ...typography.h3, marginTop: 4 }}>{currentPhase}</div>
                  </Card>
                  <Card padding={16}>
                    <span style={{ ...typography.caption }}>Next milestone</span>
                    <div style={{ ...typography.h3, marginTop: 4 }}>
                      {approvedMilestones}/{milestones.length} done
                    </div>
                  </Card>
                  <Card padding={16}>
                    <span style={{ ...typography.caption }}>Waiting on you</span>
                    <div style={{ ...typography.h3, marginTop: 4, color: waitingCount > 0 ? 'var(--orange)' : 'var(--type)' }}>
                      {waitingCount}
                    </div>
                  </Card>
                </div>

                {/* Project Timeline */}
                {isSectionVisible('milestones') && (
                  <Card>
                    <h3 style={{ ...typography.h4, margin: '0 0 12px' }}>Project timeline</h3>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {milestones.map((m) => (
                        <Badge
                          key={m.id}
                          dot
                          tone={
                            m.status === 'Approved'
                              ? 'green'
                              : m.status === 'Changes Requested'
                                ? 'orange'
                                : 'neutral'
                          }
                        >
                          {m.title} · {m.status}
                        </Badge>
                      ))}
                    </div>
                  </Card>
                )}

                {/* Scope */}
                {isSectionVisible('scope') && (
                  <Card>
                    <h3 style={{ ...typography.h4, margin: '0 0 12px' }}>Scope</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
                      <div style={{ padding: 12, borderRadius: radius.lg, backgroundColor: 'var(--surface-tint)' }}>
                        <div style={{ ...typography.labelSmall, color: 'var(--fun-green)', marginBottom: 6 }}>
                          INCLUDED
                        </div>
                        <ul style={{ margin: 0, paddingLeft: 16, display: 'flex', flexDirection: 'column', gap: 4 }}>
                          {scopeIncluded.map((s, i) => (
                            <li key={i} style={{ ...typography.bodySmall }}>{s}</li>
                          ))}
                        </ul>
                      </div>
                      <div style={{ padding: 12, borderRadius: radius.lg, backgroundColor: 'var(--surface-tint)' }}>
                        <div style={{ ...typography.labelSmall, color: 'var(--type-60)', marginBottom: 6 }}>
                          NOT INCLUDED
                        </div>
                        <ul style={{ margin: 0, paddingLeft: 16, display: 'flex', flexDirection: 'column', gap: 4 }}>
                          {scopeExcluded.map((s, i) => (
                            <li key={i} style={{ ...typography.bodySmall, color: 'var(--type-60)' }}>{s}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </Card>
                )}

                {/* Deliverables */}
                {isSectionVisible('deliverables') && (
                  <Card>
                    <h3 style={{ ...typography.h4, margin: '0 0 12px' }}>Deliverables</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {deliverables.map((d) => (
                        <div
                          key={d.id}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            flexWrap: 'wrap',
                            gap: 10,
                            padding: 12,
                            borderRadius: radius.lg,
                            backgroundColor: 'var(--surface-tint)',
                          }}
                        >
                          <div>
                            <div style={{ ...typography.bodyMedium, fontWeight: 600 }}>{d.name}</div>
                            {d.comment && <div style={{ ...typography.captionSmall }}>{d.comment}</div>}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Badge
                              tone={
                                d.status === 'Approved'
                                  ? 'green'
                                  : d.status === 'Changes Requested'
                                    ? 'orange'
                                    : 'neutral'
                              }
                            >
                              {d.status}
                            </Badge>
                            {d.requiresApproval && d.status !== 'Approved' && (
                              <>
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  onClick={() => updateDeliverableStatus(portal.id, d.id, 'Changes Requested')}
                                >
                                  Request changes
                                </Button>
                                <Button
                                  size="sm"
                                  onClick={() => updateDeliverableStatus(portal.id, d.id, 'Approved')}
                                >
                                  Approve
                                </Button>
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>
                )}

                {/* Shared Files */}
                {isSectionVisible('files') && (
                  <Card>
                    <h3 style={{ ...typography.h4, margin: '0 0 10px' }}>Shared files</h3>
                    {project?.files.length ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {project.files.map((f) => (
                          <div key={f.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', borderRadius: radius.xs, backgroundColor: 'var(--surface-tint)' }}>
                            <span style={{ ...typography.bodySmall, fontWeight: 600 }}>{f.name}</span>
                            <span style={{ ...typography.monoXs, color: 'var(--type-60)' }}>{f.size}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p style={{ ...typography.caption, margin: 0 }}>No files shared yet.</p>
                    )}
                  </Card>
                )}
              </>
            )}

            {clientTab === 'Project Plan' && (
              <Card>
                <h2 style={{ ...typography.h3, margin: '0 0 14px' }}>
                  Milestones ({approvedMilestones}/{milestones.length})
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {milestones.map((m) => (
                    <div
                      key={m.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: 10,
                        padding: '12px 14px',
                        borderRadius: radius.lg,
                        backgroundColor: 'var(--surface-tint)',
                      }}
                    >
                      <span style={{ ...typography.bodyMedium, fontWeight: 600 }}>{m.title}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Badge tone={m.status === 'Approved' ? 'green' : m.status === 'Changes Requested' ? 'orange' : 'neutral'}>
                          {m.status}
                        </Badge>
                        {m.status !== 'Approved' && (
                          <Button size="sm" onClick={() => updateMilestone(portal.id, m.id, 'Approved')}>
                            Approve
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {clientTab === 'Action Items' && (
              <Card>
                <h2 style={{ ...typography.h3, margin: '0 0 12px' }}>Needs your input</h2>
                {waitingCount === 0 ? (
                  <p style={{ ...typography.bodySmall, color: 'var(--type-60)', margin: 0 }}>
                    You&apos;re all caught up — New requests and deliverables ready for your sign-off will appear here.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {requests
                      .filter((r) => r.status === 'Pending')
                      .map((r) => (
                        <div key={r.id} style={{ padding: 12, borderRadius: radius.lg, backgroundColor: 'var(--surface-tint)', display: 'flex', flexDirection: 'column', gap: 8 }}>
                          <div style={{ ...typography.bodyMedium, fontWeight: 600 }}>{r.title}</div>
                          {r.description && <div style={{ ...typography.captionSmall }}>{r.description}</div>}
                          <div style={{ display: 'flex', gap: 8 }}>
                            <Input
                              value={requestReply[r.id] ?? ''}
                              onChange={(e) => setRequestReply((p) => ({ ...p, [r.id]: e.target.value }))}
                              placeholder="Type your response or paste link…"
                            />
                            <Button
                              size="md"
                              onClick={() => {
                                if (!requestReply[r.id]?.trim()) return;
                                submitPortalRequest(portal.id, r.id, requestReply[r.id].trim());
                              }}
                            >
                              Submit
                            </Button>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </Card>
            )}

            {clientTab === 'Messages' && (
              <Card>
                <h2 style={{ ...typography.h3, margin: '0 0 12px' }}>Messages</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 14 }}>
                  {feedback.length === 0 ? (
                    <p style={{ ...typography.caption, margin: 0 }}>No messages yet.</p>
                  ) : (
                    feedback.map((fb) => (
                      <div key={fb.id} style={{ padding: 12, borderRadius: radius.xs, backgroundColor: 'var(--surface-tint)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                          <span style={{ ...typography.labelSmall }}>{fb.author}</span>
                          <span style={{ ...typography.captionSmall }}>{fb.createdAt}</span>
                        </div>
                        <p style={{ ...typography.bodySmall, margin: 0 }}>{fb.text}</p>
                      </div>
                    ))
                  )}
                </div>
                <form onSubmit={handleComment} style={{ display: 'flex', gap: 8 }}>
                  <Input
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Write a message to the studio…"
                  />
                  <Button type="submit">Send</Button>
                </form>
              </Card>
            )}
          </div>
        </div>
      ) : (
        /* MODE 2: PORTAL SETUP */
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {(['Project plan', 'Scope', 'Deliverables', 'Requests', 'Layout'] as const).map((tab) => (
              <Button
                key={tab}
                size="sm"
                variant={setupTab === tab ? 'primary' : 'secondary'}
                onClick={() => setSetupTab(tab)}
              >
                {tab}
              </Button>
            ))}
          </div>

          {setupTab === 'Project plan' && (
            <Card style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <h3 style={{ ...typography.h4, margin: 0 }}>Project timeline ({approvedMilestones} of {milestones.length} complete)</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {milestones.map((m) => (
                  <div key={m.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', borderRadius: radius.lg, backgroundColor: 'var(--surface-tint)' }}>
                    <span style={{ ...typography.bodyMedium }}>{m.title}</span>
                    <Badge tone={m.status === 'Approved' ? 'green' : 'neutral'}>{m.status}</Badge>
                  </div>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newMilestone.trim()) return;
                  updatePortal(portal.id, {
                    milestones: [
                      ...milestones,
                      { id: `pm_${Date.now()}`, title: newMilestone.trim(), status: 'Pending' },
                    ],
                  });
                  setNewMilestone('');
                }}
                style={{ display: 'flex', gap: 8 }}
              >
                <Input value={newMilestone} onChange={(e) => setNewMilestone(e.target.value)} placeholder="New milestone phase…" />
                <Button type="submit" size="md">Add milestone</Button>
              </form>
            </Card>
          )}

          {setupTab === 'Scope' && (
            <Card>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ ...typography.labelSmall }}>INCLUDED</div>
                  {scopeIncluded.map((item, idx) => (
                    <div key={idx} style={{ padding: '8px 10px', borderRadius: radius.xs, backgroundColor: 'var(--surface-tint)', ...typography.bodySmall }}>
                      {item}
                    </div>
                  ))}
                  <div style={{ display: 'flex', gap: 6 }}>
                    <Input value={newScopeInc} onChange={(e) => setNewScopeInc(e.target.value)} placeholder="+ Add item..." />
                    <Button
                      size="md"
                      variant="secondary"
                      onClick={() => {
                        if (!newScopeInc.trim()) return;
                        updatePortal(portal.id, { scopeIncluded: [...scopeIncluded, newScopeInc.trim()] });
                        setNewScopeInc('');
                      }}
                    >
                      Add
                    </Button>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ ...typography.labelSmall }}>NOT INCLUDED</div>
                  {scopeExcluded.map((item, idx) => (
                    <div key={idx} style={{ padding: '8px 10px', borderRadius: radius.xs, backgroundColor: 'var(--surface-tint)', ...typography.bodySmall }}>
                      {item}
                    </div>
                  ))}
                  <div style={{ display: 'flex', gap: 6 }}>
                    <Input value={newScopeExc} onChange={(e) => setNewScopeExc(e.target.value)} placeholder="+ Add item..." />
                    <Button
                      size="md"
                      variant="secondary"
                      onClick={() => {
                        if (!newScopeExc.trim()) return;
                        updatePortal(portal.id, { scopeExcluded: [...scopeExcluded, newScopeExc.trim()] });
                        setNewScopeExc('');
                      }}
                    >
                      Add
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          )}

          {setupTab === 'Deliverables' && (
            <Card style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ ...typography.h4, margin: 0 }}>Deliverables ({deliverables.length})</h3>
                <Button size="sm" leadingIcon="Plus" onClick={() => setDelivModalOpen(true)}>
                  Add Deliverable
                </Button>
              </div>
              {deliverables.map((d) => (
                <div key={d.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 12px', borderRadius: radius.lg, backgroundColor: 'var(--surface-tint)' }}>
                  <div>
                    <div style={{ ...typography.bodyMedium, fontWeight: 600 }}>{d.name}</div>
                    <div style={{ ...typography.captionSmall }}>{d.dueDate}</div>
                  </div>
                  <Badge tone={d.status === 'Approved' ? 'green' : 'neutral'}>{d.status}</Badge>
                </div>
              ))}
            </Card>
          )}

          {setupTab === 'Requests' && (
            <Card style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <h3 style={{ ...typography.h4, margin: 0 }}>Requests ({requests.length})</h3>
                <Button size="sm" leadingIcon="Plus" onClick={() => setReqModalOpen(true)}>
                  Add Request
                </Button>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {REQUEST_TEMPLATES.map((tpl) => (
                  <Button
                    key={tpl}
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setReqTitle(tpl);
                      setReqModalOpen(true);
                    }}
                  >
                    + {tpl}
                  </Button>
                ))}
              </div>
              {requests.map((r) => (
                <div key={r.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 12px', borderRadius: radius.lg, backgroundColor: 'var(--surface-tint)' }}>
                  <div>
                    <div style={{ ...typography.bodyMedium, fontWeight: 600 }}>{r.title}</div>
                    {r.response && <div style={{ ...typography.captionSmall }}>{r.response}</div>}
                  </div>
                  <Badge tone={r.status === 'Submitted' ? 'green' : 'orange'}>{r.status}</Badge>
                </div>
              ))}
            </Card>
          )}

          {setupTab === 'Layout' && (
            <Card style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <h3 style={{ ...typography.h4, margin: 0 }}>Portal Layout</h3>
              <p style={{ ...typography.caption, margin: 0 }}>
                Changes apply to the live portal immediately.
              </p>
              {layoutSections.map((sec, idx) => (
                <div
                  key={sec.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 12px',
                    borderRadius: radius.lg,
                    backgroundColor: 'var(--surface-tint)',
                  }}
                >
                  <span style={{ ...typography.bodyMedium, fontWeight: 600 }}>{sec.label}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Button size="sm" variant="ghost" disabled={idx === 0} onClick={() => moveLayoutSection(idx, -1)}>
                      ↑
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={idx === layoutSections.length - 1}
                      onClick={() => moveLayoutSection(idx, 1)}
                    >
                      ↓
                    </Button>
                    <Button
                      size="sm"
                      variant={sec.visible ? 'primary' : 'secondary'}
                      onClick={() =>
                        updatePortal(portal.id, {
                          layoutSections: layoutSections.map((s) =>
                            s.id === sec.id ? { ...s, visible: !s.visible } : s
                          ),
                        })
                      }
                    >
                      {sec.visible ? 'Visible' : 'Hidden'}
                    </Button>
                  </div>
                </div>
              ))}
            </Card>
          )}
        </div>
      )}

      {/* Share Client Portal Modal */}
      <Modal
        open={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        title="Share client portal"
        maxWidth={500}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ padding: 10, borderRadius: radius.xs, backgroundColor: 'var(--surface-tint)', ...typography.monoSmall }}>
            {portalUrl}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <Button
              size="sm"
              variant="secondary"
              leadingIcon="Copy"
              onClick={() => {
                navigator.clipboard?.writeText(portalUrl);
                addToast('Client portal link copied', 'success');
              }}
            >
              Copy client link
            </Button>
          </div>
          <div style={{ borderTop: '1px solid var(--hairline)', paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <Input
              label="Email client link"
              type="email"
              value={emailTo}
              onChange={(e) => setEmailTo(e.target.value)}
              placeholder="name@company.com"
            />
            <Button
              size="sm"
              disabled={!emailTo.trim()}
              onClick={() => {
                addToast(`Sent portal invite to ${emailTo}`, 'success');
                setShareModalOpen(false);
              }}
            >
              Send email
            </Button>
          </div>
        </div>
      </Modal>

      {/* Ask for a Proposal Modal */}
      <Modal
        open={askProposalOpen}
        onClose={() => setAskProposalOpen(false)}
        title="Ask for a proposal"
        maxWidth={460}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!askNeed.trim()) return;
            addProposal({
              clientId: portal.clientId,
              title: askNeed.trim().slice(0, 60),
              number: `PROP-2026-REQ`,
              status: 'Draft',
              currency: 'USD',
              positioning: askNeed.trim(),
              services: [{ id: `ps_${Date.now()}`, name: 'Requested Scope', description: askNeed.trim(), price: Number(askBudget) || 5000 }],
              terms: 'Net 14',
            });
            setAskNeed('');
            setAskBudget('');
            setAskProposalOpen(false);
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
        >
          <Textarea label="What do you need?*" value={askNeed} onChange={(e) => setAskNeed(e.target.value)} required />
          <Input label="Budget (optional)" type="number" value={askBudget} onChange={(e) => setAskBudget(e.target.value)} />
          <Button type="submit">Send request</Button>
        </form>
      </Modal>

      {/* Add Deliverable Modal */}
      <Modal open={delivModalOpen} onClose={() => setDelivModalOpen(false)} title="Add Deliverable" maxWidth={460}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!delivName.trim()) return;
            addPortalDeliverable(portal.id, {
              name: delivName.trim(),
              url: delivUrl.trim() || undefined,
              dueDate: delivDue,
              requiresApproval: delivApproval,
              comment: delivComment.trim() || undefined,
            });
            setDelivName('');
            setDelivUrl('');
            setDelivComment('');
            setDelivModalOpen(false);
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
        >
          <Input label="Name*" value={delivName} onChange={(e) => setDelivName(e.target.value)} required />
          <Input label="URL (optional)" value={delivUrl} onChange={(e) => setDelivUrl(e.target.value)} placeholder="https://..." />
          <Input label="Due Date (optional)" type="date" value={delivDue} onChange={(e) => setDelivDue(e.target.value)} />
          <Textarea label="Comment for client (optional)" value={delivComment} onChange={(e) => setDelivComment(e.target.value)} />
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 600 }}>
            <input type="checkbox" checked={delivApproval} onChange={(e) => setDelivApproval(e.target.checked)} />
            Requires Approval
          </label>
          <Button type="submit">Save</Button>
        </form>
      </Modal>

      {/* Add Request Modal */}
      <Modal open={reqModalOpen} onClose={() => setReqModalOpen(false)} title="Add Request" maxWidth={460}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!reqTitle.trim()) return;
            addPortalRequest(portal.id, {
              title: reqTitle.trim(),
              description: reqDesc.trim() || undefined,
              dueDate: reqDue,
            });
            setReqTitle('');
            setReqDesc('');
            setReqModalOpen(false);
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
        >
          <Input label="Title*" value={reqTitle} onChange={(e) => setReqTitle(e.target.value)} required />
          <Textarea label="Description (optional)" value={reqDesc} onChange={(e) => setReqDesc(e.target.value)} />
          <Input label="Date Due (optional)" type="date" value={reqDue} onChange={(e) => setReqDue(e.target.value)} />
          <Button type="submit">Save</Button>
        </form>
      </Modal>
    </div>
  );
};
