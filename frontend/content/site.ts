/** Editable public website copy. No secrets, private operator instructions or fabricated activity. */
export const brand = {
  name: 'CleanTender',
  company: 'Horosyx Labs',
  team: 'Team Horous',
  tagline: 'Sealed procurement, verifiable awards and milestone-gated escrow.',
  description:
    'A dual-chain testnet procurement platform combining Midnight zero-knowledge bid commitments with Cardano milestone escrow.',
  projectStatus: 'Hackathon prototype · Midnight & Cardano Preprod',
  // TODO(owner): supply confirmed details. Empty values are deliberately not rendered.
  contactEmail: '',
  website: '',
  socialLinks: [] as { label: string; href: string }[],
  members: [
    {
      name: 'Achintha Sewmina Gamage',
      role: 'Founder & Lead Engineer',
      initials: 'AS',
      photo: '',
      bio: 'Architect of CleanTender across Midnight Compact circuits, Cardano Aiken escrow, FastAPI relayer workers and the Next.js web application.',
      profileUrl: '',
    },
  ],
};

export const navigation = [
  ['Explore', '/tenders'],
  ['Public records', '/transparency'],
  ['How it works', '/guide'],
  ['About', '/about'],
  ['Help', '/help'],
] as const;

export const footerCopy = {
  title: 'Ready for a clearer procurement process?',
  description:
    'Explore active testnet tenders, inspect public award records or follow a role-by-role guide.',
  action: 'Get started',
  credits: 'Project credits',
};

export const footerGroups = [
  {
    title: 'Explore',
    links: [
      ['Tender marketplace', '/tenders'],
      ['Public records', '/transparency'],
      ['How it works', '/guide'],
    ],
  },
  {
    title: 'Get started',
    links: [
      ['Buyer guide', '/guide/buyer'],
      ['Vendor guide', '/guide/vendor'],
      ['Visitor guide', '/guide/visitor'],
      ['Help centre', '/help'],
    ],
  },
  {
    title: 'Horosyx Labs',
    links: [
      ['About & team', '/about'],
      ['Privacy & safety', '/privacy'],
      ['Accessibility', '/accessibility'],
    ],
  },
];

export const home = {
  eyebrow: 'ZERO-KNOWLEDGE SEALED PROCUREMENT',
  headline: ['Fair competition.', 'Clear decisions.'],
  intro:
    'Publish tenders, submit confidential bids sealed on Midnight and settle verified delivery milestones through Cardano escrow—in one transparent workflow for buyers, suppliers and auditors.',
  primary: 'Explore tenders',
  secondary: 'See how it works',
  signedIn: 'My workspace',
  artLabel: 'MIDNIGHT ZK BIDS / CARDANO ESCROW',
  artCaption: 'End-to-end sealed procurement and milestone settlement lifecycle',
  manifesto: {
    eyebrow: 'THE IDEA',
    title: 'Trust should be engineered into the process.',
    text: 'Procurement leakage happens when prices are exposed before deadlines or payments move without verified delivery. CleanTender separates confidential bid evaluation on Midnight from accountable milestone escrow on Cardano so every participant can verify each step.',
  },
  features: [
    {
      number: '01',
      icon: 'lock',
      tag: 'CONFIDENTIAL BIDDING',
      title: 'Keep prices sealed until deadline.',
      text: 'Vendors submit a cryptographic commitment rather than a plaintext quote. Bid amounts remain hidden during the submission window and are only revealed once bidding closes.',
      link: 'Learn about sealed bids',
      href: '/guide/vendor',
      tone: 'violet',
    },
    {
      number: '02',
      icon: 'approvals',
      tag: 'ACCOUNTABLE CONTRACTS',
      title: 'Release funds by verified milestone.',
      text: 'After an award, winning suppliers submit deliverable evidence for buyer review and independent auditor sign-off before Cardano escrow releases each payment tranche.',
      link: 'Explore the buyer journey',
      href: '/guide/buyer',
      tone: 'aqua',
    },
    {
      number: '03',
      icon: 'activity',
      tag: 'PUBLIC RECORDS',
      title: 'Inspect every recorded decision.',
      text: 'Browse published tenders, commitment records, winning awards and on-chain settlement references instead of relying on opaque off-chain logs.',
      link: 'View public records',
      href: '/transparency',
      tone: 'blue',
    },
  ],
  stages: [
    {
      number: '01',
      title: 'Publish',
      label: 'Set the terms',
      text: 'The buyer defines the scope, maximum budget ceiling, delivery milestones and deadlines, locking testnet escrow to back the contract.',
      detail: 'Published tender',
      icon: 'tenders',
    },
    {
      number: '02',
      title: 'Bid',
      label: 'Keep the price sealed',
      text: 'Suppliers generate a Midnight commitment locally and export their private version 3 JSON receipt. Plaintext bid prices are never published during bidding.',
      detail: 'Commitment recorded',
      icon: 'lock',
    },
    {
      number: '03',
      title: 'Award',
      label: 'Reveal and verify',
      text: 'Suppliers reveal their original bids after the deadline. Midnight verifies eligible quotes, records the lowest valid winner and frees surplus budget.',
      detail: 'Verified award record',
      icon: 'outcomes',
    },
    {
      number: '04',
      title: 'Deliver',
      label: 'Review the work',
      text: 'The winning supplier submits milestone deliverables and supporting evidence. Both the buyer and the assigned auditor independently review and approve the work.',
      detail: 'Independent review',
      icon: 'approvals',
    },
    {
      number: '05',
      title: 'Settle',
      label: 'Follow the payment',
      text: 'Approved milestones settle through Cardano Preprod escrow (99% to the supplier, 1% protocol fee), with transaction hashes and eligible refunds recorded on-chain.',
      detail: 'Recorded settlement',
      icon: 'payments',
    },
  ],
  roles: [
    {
      role: 'buyer',
      title: 'I need to procure',
      text: 'Create tenders, review revealed awards and approve supplier deliverables.',
      href: '/guide/buyer',
      icon: 'tenders',
    },
    {
      role: 'vendor',
      title: 'I want to supply',
      text: 'Discover open tenders, submit sealed bids and deliver awarded milestones.',
      href: '/guide/vendor',
      icon: 'wallet',
    },
    {
      role: 'visitor',
      title: 'I want to understand',
      text: 'Inspect published opportunities, award records and settlement history.',
      href: '/guide/visitor',
      icon: 'search',
    },
  ],
  networks: [
    {
      name: 'Midnight',
      description: 'Zero-knowledge bid commitments and eligible winner verification',
      href: 'https://midnight.network/',
    },
    {
      name: 'Cardano',
      description: 'Preprod Aiken smart-contract escrow and milestone settlement',
      href: 'https://cardano.org/',
    },
  ],
  limits:
    'CleanTender is a testnet hackathon prototype. It uses platform-managed signing wallets and a trusted relay; the database operator can access the private bid-account association. It does not provide independent cross-chain proofs or real-money procurement.',
  sections: {
    process: {
      eyebrow: 'THE PROCESS',
      title: ['From opportunity', 'to outcome.'],
      description:
        'Five structured stages with clear role separation—from sealed submission to audited payout—without requiring users to manage raw blockchain tooling.',
    },
    market: {
      eyebrow: 'LIVE MARKETPLACE',
      title: ['Find your next', 'opportunity.'],
      description: 'Explore published tenders directly from this testnet installation.',
      action: 'Browse all tenders',
    },
    technology: {
      eyebrow: 'THE TECHNOLOGY',
      title: ['Two networks.', 'One workflow.'],
      action: 'Understand privacy & safety',
    },
    help: {
      eyebrow: 'GET STARTED',
      primary: 'Read the guides',
      secondary: 'Visit help centre',
    },
  },
  help: {
    title: 'Your first step starts here.',
    text: 'Choose a role guide for step-by-step instructions, or find answers to wallet setup, JSON bid receipts and milestone settlement questions.',
  },
};

export const about = {
  eyebrow: 'ABOUT HOROSYX LABS',
  title: 'Make procurement trust verifiable.',
  intro:
    'CleanTender is a procurement integrity project built by Team Horous under Horosyx Labs. We combine confidential bidding with milestone-gated escrow to show how institutional and public procurement can prevent bid leakage and payment disputes.',
  vision: {
    title: 'A fairer way to compete.',
    text: 'We envision a procurement standard where suppliers compete strictly on merit, buyers recover unused budget automatically and auditors verify outcomes without friction.',
  },
  mission: {
    title: 'Make cryptographic assurance practical.',
    text: 'Unify sealed bids, verifiable awards, evidence review and milestone payouts in one clean interface that any buyer, vendor or reviewer can navigate.',
  },
  principles: [
    {
      title: 'Confidential competition',
      text: 'Separate bid submission from price disclosure until the deadline closes.',
      icon: 'lock',
    },
    {
      title: 'Dual-review accountability',
      text: 'Require both buyer acceptance and independent auditor sign-off before releasing escrow.',
      icon: 'approvals',
    },
    {
      title: 'Operational clarity',
      text: 'Surface the next required action, responsible role and on-chain status in plain language.',
      icon: 'tenders',
    },
  ],
  status:
    'A hackathon prototype running on Midnight and Cardano Preprod. Not a production procurement service. Legal compliance, independent cross-chain verification and real-money operation are not established.',
  history:
    'Initiated in 2026 by Achintha Sewmina Gamage at Horosyx Labs to address pre-deadline bid leakage and delayed contractor settlements in emerging-market and institutional procurement.',
};