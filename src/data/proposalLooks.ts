import type { ProposalDesignConfig, ProposalPage } from '../types/monodesk';

export interface ProposalLookTheme {
  id: string;
  name: string;
  accentColor: string;
  pageColor: string;
  textColor: string;
  coverBg: string;
  coverFg: string;
  coverAccent: string;
  headingFont: string;
  bodyFont: string;
  corners: 'Square' | 'Soft' | 'Round';
  spacing: 'Compact' | 'Regular' | 'Airy';
}

export const PROPOSAL_LOOKS: ProposalLookTheme[] = [
  {
    id: 'Default',
    name: 'Default',
    accentColor: '#FE4B05',
    pageColor: '#EAE6E0',
    textColor: '#000000',
    coverBg: '#232325',
    coverFg: '#FFFFFF',
    coverAccent: '#FE4B05',
    headingFont: 'System sans',
    bodyFont: 'System sans',
    corners: 'Soft',
    spacing: 'Regular',
  },
  {
    id: 'Simple',
    name: 'Simple',
    accentColor: '#111827',
    pageColor: '#EAE6DF',
    textColor: '#161616',
    coverBg: '#EAE6DF',
    coverFg: '#161616',
    coverAccent: '#161616',
    headingFont: 'System sans',
    bodyFont: 'System sans',
    corners: 'Soft',
    spacing: 'Regular',
  },
  {
    id: 'Bold',
    name: 'Bold',
    accentColor: '#FF4306',
    pageColor: '#FFFFFF',
    textColor: '#111827',
    coverBg: '#FF4306',
    coverFg: '#FFFFFF',
    coverAccent: '#FFFFFF',
    headingFont: 'Space Grotesk',
    bodyFont: 'Inter',
    corners: 'Square',
    spacing: 'Regular',
  },
  {
    id: 'Editorial',
    name: 'Editorial',
    accentColor: '#FF4306',
    pageColor: '#FFFFFF',
    textColor: '#161616',
    coverBg: '#FFFFFF',
    coverFg: '#161616',
    coverAccent: '#FF4306',
    headingFont: 'Playfair Display',
    bodyFont: 'DM Sans',
    corners: 'Square',
    spacing: 'Airy',
  },
  {
    id: 'Minimal',
    name: 'Minimal',
    accentColor: '#111827',
    pageColor: '#FFFFFF',
    textColor: '#111827',
    coverBg: '#FFFFFF',
    coverFg: '#111827',
    coverAccent: '#111827',
    headingFont: 'Inter',
    bodyFont: 'Inter',
    corners: 'Soft',
    spacing: 'Airy',
  },
  {
    id: 'Studio',
    name: 'Studio',
    accentColor: '#6D28D9',
    pageColor: '#F3F1EC',
    textColor: '#161616',
    coverBg: '#27272A',
    coverFg: '#FFFFFF',
    coverAccent: '#A78BFA',
    headingFont: 'Space Grotesk',
    bodyFont: 'DM Sans',
    corners: 'Round',
    spacing: 'Regular',
  },
  {
    id: 'Classic',
    name: 'Classic',
    accentColor: '#1F2937',
    pageColor: '#FFFFFF',
    textColor: '#111827',
    coverBg: '#FFFFFF',
    coverFg: '#111827',
    coverAccent: '#1F2937',
    headingFont: 'Georgia',
    bodyFont: 'Inter',
    corners: 'Square',
    spacing: 'Regular',
  },
  {
    id: 'Modern',
    name: 'Modern',
    accentColor: '#16A34A',
    pageColor: '#F8FAFC',
    textColor: '#0F172A',
    coverBg: '#1E293B',
    coverFg: '#FFFFFF',
    coverAccent: '#4ADE80',
    headingFont: 'Plus Jakarta Sans',
    bodyFont: 'Inter',
    corners: 'Round',
    spacing: 'Regular',
  },
  {
    id: 'Ledger',
    name: 'Ledger',
    accentColor: '#1C64F5',
    pageColor: '#F9FAFB',
    textColor: '#111827',
    coverBg: '#F3F4F6',
    coverFg: '#111827',
    coverAccent: '#1C64F5',
    headingFont: 'IBM Plex Sans',
    bodyFont: 'IBM Plex Sans',
    corners: 'Square',
    spacing: 'Compact',
  },
  {
    id: 'Noir',
    name: 'Noir',
    accentColor: '#D1FF6E',
    pageColor: '#0B0F19',
    textColor: '#F5F5F4',
    coverBg: '#0B0F19',
    coverFg: '#F5F5F4',
    coverAccent: '#D1FF6E',
    headingFont: 'Space Grotesk',
    bodyFont: 'Inter',
    corners: 'Square',
    spacing: 'Regular',
  },
];

export const PROPOSAL_FONT_OPTIONS = [
  'System sans',
  'Georgia',
  'Space Grotesk',
  'DM Sans',
  'Inter',
  'Playfair Display',
  'Plus Jakarta Sans',
  'IBM Plex Sans',
  'Lora',
  'Merriweather',
  'Instrument Serif',
  'Cormorant Garamond',
  'Bricolage Grotesque',
  'Fraunces',
  'JetBrains Mono',
  'IBM Plex Mono',
];

export function getLookTheme(lookId?: string): ProposalLookTheme {
  return PROPOSAL_LOOKS.find((l) => l.id === lookId) ?? PROPOSAL_LOOKS[0];
}

export function createDesignFromLook(
  lookId?: string,
  brandColor?: string,
  colourSource: 'brand' | 'look' = 'look'
): ProposalDesignConfig {
  const look = getLookTheme(lookId);
  return {
    showAs: 'Document',
    colourSource,
    accentColor: colourSource === 'brand' && brandColor ? brandColor : look.accentColor,
    pageColor: look.pageColor,
    textColor: look.textColor,
    headingFont: look.headingFont,
    bodyFont: look.bodyFont,
    textSize: 'Regular',
    spacing: look.spacing,
    corners: look.corners,
  };
}

export function buildDefaultProposalPages(params: {
  title: string;
  clientName: string;
  positioning: string;
  terms: string;
  blank?: boolean;
}): ProposalPage[] {
  const { title, clientName, positioning, terms, blank } = params;
  const uid = (p: string) => `${p}_${Math.random().toString(36).slice(2, 8)}`;

  if (blank) {
    return [
      {
        id: uid('pg'),
        title: 'Cover',
        type: 'cover',
        layout: 'Classic',
        blocks: [
          {
            id: uid('blk'),
            type: 'title',
            heading: title || 'Untitled proposal',
            subtitle: `Prepared for ${clientName || 'Client'}`,
            showClientName: true,
            showDates: true,
          },
        ],
      },
      {
        id: uid('pg'),
        title: 'Overview',
        type: 'overview',
        layout: 'Big dates',
        blocks: [
          {
            id: uid('blk'),
            type: 'title',
            label: 'Overview',
            heading: 'Project Overview',
            size: 'Large',
            align: 'Left',
          },
          {
            id: uid('blk'),
            type: 'text',
            text: positioning || 'Add an overview of the goals, context, and expected outcomes.',
            size: 'Regular',
            align: 'Left',
          },
          {
            id: uid('blk'),
            type: 'key_dates',
            label: 'Key dates',
            items: [
              { id: uid('kd'), title: 'Kickoff', subtitle: 'Week 1' },
              { id: uid('kd'), title: 'Delivery', subtitle: 'Week 4' },
            ],
          },
        ],
      },
      {
        id: uid('pg'),
        title: 'Pricing',
        type: 'pricing',
        layout: 'Itemised',
        blocks: [
          {
            id: uid('blk'),
            type: 'pricing',
            heading: 'Investment',
            text: 'Itemised deliverables and milestones.',
            pricingDisplay: 'Every line item',
          },
          {
            id: uid('blk'),
            type: 'scope',
            heading: 'Scope',
            showIncluded: true,
            showNotIncluded: true,
          },
        ],
      },
      {
        id: uid('pg'),
        title: 'Why us',
        type: 'why_us',
        layout: 'Big statement',
        blocks: [
          {
            id: uid('blk'),
            type: 'title',
            label: 'Why us',
            heading: 'Senior craft, zero fluff.',
            size: 'Large',
            align: 'Left',
          },
          {
            id: uid('blk'),
            type: 'text',
            text: 'Explain why your studio is uniquely suited to deliver this engagement.',
          },
        ],
      },
      {
        id: uid('pg'),
        title: 'Terms',
        type: 'terms',
        layout: 'Full terms',
        blocks: [
          {
            id: uid('blk'),
            type: 'title',
            label: 'Terms',
            heading: 'Terms & Conditions',
          },
          {
            id: uid('blk'),
            type: 'text',
            text: terms || '50% deposit upon acceptance, 50% on completion. Net 14.',
            size: 'Small',
          },
        ],
      },
      {
        id: uid('pg'),
        title: 'Next steps',
        type: 'next_steps',
        layout: 'Contact, headline, accept',
        blocks: [
          {
            id: uid('blk'),
            type: 'contact_details',
            label: 'Questions?',
            text: 'Reply directly or book a quick call anytime.',
            showLogo: true,
          },
          {
            id: uid('blk'),
            type: 'accept_sign',
            heading: 'Ready when you are',
            text: 'Sign below to approve this proposal and kick off the project.',
          },
        ],
      },
    ];
  }

  return [
    {
      id: uid('pg'),
      title: 'Cover',
      type: 'cover',
      layout: 'Classic',
      blocks: [
        {
          id: uid('blk'),
          type: 'title',
          heading: title || 'Website Redesign & Brand System',
          subtitle: `Prepared for ${clientName || 'Client'}`,
          showClientName: true,
          showDates: true,
        },
      ],
    },
    {
      id: uid('pg'),
      title: 'Overview',
      type: 'overview',
      layout: 'Brief and sidebar',
      blocks: [
        {
          id: uid('blk'),
          type: 'title',
          label: 'Overview',
          heading: 'A clear path from brief to launch',
          size: 'Large',
          align: 'Left',
        },
        {
          id: uid('blk'),
          type: 'text',
          text:
            positioning ||
            'We will craft a high-converting digital presence and cohesive visual language designed to elevate your brand and streamline customer conversion.',
          size: 'Regular',
          align: 'Left',
        },
        {
          id: uid('blk'),
          type: 'key_dates',
          label: 'Key dates',
          items: [
            { id: uid('kd'), title: 'Discovery & Audit', subtitle: 'Week 1' },
            { id: uid('kd'), title: 'Design Direction', subtitle: 'Week 2–3' },
            { id: uid('kd'), title: 'Build & Launch', subtitle: 'Week 4–6' },
          ],
        },
        {
          id: uid('blk'),
          type: 'callout',
          tone: 'Neutral',
          heading: 'Dedicated async updates',
          text: 'Every milestone includes a private client portal link for fast feedback and sign-off.',
        },
      ],
    },
    {
      id: uid('pg'),
      title: 'Pricing',
      type: 'pricing',
      layout: 'Itemised',
      blocks: [
        {
          id: uid('blk'),
          type: 'pricing',
          heading: 'Pricing & Deliverables',
          text: 'Transparent fixed-fee milestones with no hidden extras.',
          pricingDisplay: 'Every line item',
        },
        {
          id: uid('blk'),
          type: 'scope',
          heading: 'What is included',
          showIncluded: true,
          showNotIncluded: true,
        },
        {
          id: uid('blk'),
          type: 'payment_schedule',
          heading: 'Payment schedule',
          items: [
            { id: uid('pm'), title: 'Deposit', percent: 50, due: 'On acceptance (deposit)' },
            { id: uid('pm'), title: 'Final milestone', percent: 50, due: 'On completion' },
          ],
        },
      ],
    },
    {
      id: uid('pg'),
      title: 'Why us',
      type: 'why_us',
      layout: 'Big statement',
      blocks: [
        {
          id: uid('blk'),
          type: 'title',
          label: 'Why us',
          heading: 'Built by senior designers & engineers.',
          size: 'Large',
          align: 'Left',
        },
        {
          id: uid('blk'),
          type: 'text',
          text: 'No hand-offs to junior teams. You work directly with the people designing, writing, and shipping your project.',
        },
      ],
    },
    {
      id: uid('pg'),
      title: 'Case studies',
      type: 'case_studies',
      layout: 'Grid',
      blocks: [
        {
          id: uid('blk'),
          type: 'case_studies',
          heading: 'Selected work',
          items: [
            {
              id: uid('cs'),
              title: 'Northstar Commerce',
              subtitle: '+42% checkout conversion after full design system & web rebuild.',
              url: 'https://example.com',
            },
            {
              id: uid('cs'),
              title: 'Atelier Studio',
              subtitle: 'Brand identity, editorial site, and custom client portal.',
              url: 'https://example.com',
            },
          ],
        },
      ],
    },
    {
      id: uid('pg'),
      title: 'Terms',
      type: 'terms',
      layout: 'Full terms',
      blocks: [
        {
          id: uid('blk'),
          type: 'title',
          label: 'Terms',
          heading: 'Terms & Conditions',
        },
        {
          id: uid('blk'),
          type: 'text',
          text: terms || '50% deposit upon signature, 50% on final delivery. Net 14. All intellectual property transfers upon final payment.',
          size: 'Small',
        },
      ],
    },
    {
      id: uid('pg'),
      title: 'Next steps',
      type: 'next_steps',
      layout: 'Contact, headline, accept',
      blocks: [
        {
          id: uid('blk'),
          type: 'contact_details',
          label: 'Contact',
          text: 'Have a question before signing? Reach out anytime.',
          showLogo: true,
        },
        {
          id: uid('blk'),
          type: 'accept_sign',
          heading: 'Ready when you are',
          text: 'The printed PDF shows signature and date lines instead of the button.',
        },
      ],
    },
  ];
}
