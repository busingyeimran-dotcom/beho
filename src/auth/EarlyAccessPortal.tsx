import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Building2,
  CheckCircle2,
  Compass,
  Layers,
  LogOut,
  Mail,
  Printer,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { type AuthUser } from './apiClient';
import { BehoIcon, BehoWordmark } from '../components/BehoBrand';
import { GoldenParticleWave } from './GoldenParticleWave';
import { applyClientSeoMeta } from '../utils/seoRouting';

interface EarlyAccessPortalProps {
  user: AuthUser;
  newlyRegistered?: boolean;
  onLogout: () => Promise<void>;
}

type BriefChapterId = 'what-is-beho' | 'what-beho-does' | 'for-businesses' | 'testing-journey';

interface BriefChapter {
  id: BriefChapterId;
  number: string;
  tabLabel: string;
  title: string;
  lead: string;
  points: Array<{ heading: string; body: string }>;
}

const BEHO_BRIEF_CHAPTERS: BriefChapter[] = [
  {
    id: 'what-is-beho',
    number: '01',
    tabLabel: 'What is BEHO',
    title: '01. What is BEHO Global?',
    lead: 'BEHO Global is a next-generation digital showroom and multi-category commerce ecosystem designed to make online discovery feel as tangible, trustworthy, and effortless as walking into a flagship store.',
    points: [
      {
        heading: 'Built Beyond Flat Product Listings',
        body: 'Traditional marketplaces reduce complex products into static thumbnails. BEHO elevates commerce into living interactive spaces where buyers inspect electronics, luxury vehicles, real estate, home interiors, and fashion with clarity and confidence.',
      },
      {
        heading: 'One Unified Ecosystem',
        body: 'From verified flagship studios in Kampala and across East Africa to international partners, BEHO unifies product discovery, 3D inspection, merchant verification, and secure checkout under one refined roof.',
      },
      {
        heading: 'Crafted for Speed and Trust',
        body: 'Every storefront, listing, and seller identity on BEHO is structured around transparent verification so shoppers know exactly who they are buying from and what they are receiving.',
      },
    ],
  },
  {
    id: 'what-beho-does',
    number: '02',
    tabLabel: 'What BEHO Does',
    title: '02. What BEHO Does for Shoppers & Explorers',
    lead: 'Whether you are comparing flagship smartphones, inspecting a pre-owned luxury SUV, or reserving an architectural residence, BEHO gives you deeper insight before you ever spend a shilling.',
    points: [
      {
        heading: 'Interactive 3D Showrooms',
        body: 'Rotate, zoom, and inspect real hardware, vehicle exteriors, and curated product studios directly in your browser — complete with transparent condition notes and live specifications.',
      },
      {
        heading: 'Verified Multi-Category Discovery',
        body: 'Browse Electronics, Automotive, Real Estate & Hospitality, Home & Living, and Fashion & Apparel through dedicated storefronts backed by structured quality assurance.',
      },
      {
        heading: 'Direct Confidence from Discovery to Delivery',
        body: 'Connect directly with verified merchants, review authentic seller profiles, and transact with escrow-grade protection built into the marketplace workflow.',
      },
    ],
  },
  {
    id: 'for-businesses',
    number: '03',
    tabLabel: 'For Businesses',
    title: '03. The Only App Every Business Needs',
    lead: 'BEHO equips ambitious businesses — from boutique studios to automotive dealerships and property developers — with enterprise-grade digital presentation without the complexity of building from scratch.',
    points: [
      {
        heading: 'Turn Physical Stock into Digital Showrooms',
        body: 'Transform everyday phones, laptops, vehicles, furniture, and spaces into immersive online showrooms that captivate serious buyers 24 hours a day.',
      },
      {
        heading: 'Verified Flagship Storefronts & Global Visibility',
        body: 'Every verified Tier 1 partner receives a dedicated public showroom profile engineered for search discoverability, clean sharing, and immediate brand prestige.',
      },
      {
        heading: 'Intelligent Merchant Tools Built In',
        body: 'Manage inventory presentation, structured buyer Q&A, order tracking, and customer inquiries from one unified platform built to scale with your business.',
      },
    ],
  },
  {
    id: 'testing-journey',
    number: '04',
    tabLabel: 'Your First Test',
    title: '04. Your First-Priority Testing Journey',
    lead: 'Because you registered early, your account is recorded in our administration ledger at the front of the private testing cohort — ahead of the general public release.',
    points: [
      {
        heading: 'Step 1 — Account Saved & Reserved (Complete)',
        body: 'Your account profile and email address are permanently registered in the BEHO Global platform database and visible to our onboarding team.',
      },
      {
        heading: 'Step 2 — Final Construction & Quality Polish (In Progress)',
        body: 'Our engineering and quality teams are completing final showroom performance tuning, merchant verification checks, and deployment hardening.',
      },
      {
        heading: 'Step 3 — First-Priority Email Invitation (Next)',
        body: 'The moment the deployed platform is ready for testing — even before public launch — we will send a priority invitation directly to your registered email address so you can explore BEHO first.',
      },
    ],
  },
];

export const EarlyAccessPortal: React.FC<EarlyAccessPortalProps> = ({
  user,
  newlyRegistered = false,
  onLogout,
}) => {
  const [activeChapter, setActiveChapter] = useState<BriefChapterId>('what-is-beho');
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    applyClientSeoMeta({
      title: 'Early Access Reserved — BEHO Global',
      description:
        'Thank you for registering with BEHO Global. Your email is prioritized for first testing before public release.',
      robots: 'noindex, nofollow',
    });
  }, []);

  const priorityCode = `BEHO-PT-${user.id.replace(/[^a-zA-Z0-9]/g, '').slice(0, 6).toUpperCase()}`;
  const currentChapter =
    BEHO_BRIEF_CHAPTERS.find((c) => c.id === activeChapter) || BEHO_BRIEF_CHAPTERS[0];

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await onLogout();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div
      className="relative min-h-screen w-full bg-[#070605] text-white font-['Plus_Jakarta_Sans'] selection:bg-[#e5be57]/30 selection:text-white overflow-x-clip"
      style={{
        background:
          'radial-gradient(75% 45% at 50% 0%, #1c160d 0%, #0d0b08 42%, #070605 100%)',
      }}
    >
      {/* Subtle Animated Golden Particle Wave Atmosphere */}
      <GoldenParticleWave
        variant="right-wave"
        className="fixed inset-0 w-full h-full opacity-80 z-0"
      />

      {/* Top Luxury Bar — Brand + Quiet Sign Out Only (No Marketplace Bypass) */}
      <header className="relative z-20 w-full border-b border-white/[0.08] bg-[#090806]/80 backdrop-blur-md">
        <div className="max-w-[1060px] mx-auto px-5 sm:px-8 py-4 flex items-center justify-between gap-6">
          <div className="inline-flex items-center gap-3 shrink-0">
            <span className="relative flex items-center justify-center">
              <span
                aria-hidden="true"
                className="beho-icon-aura absolute -inset-2 rounded-full blur-md pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle, rgba(246, 206, 108, 0.45) 0%, rgba(0,0,0,0) 72%)',
                }}
              />
              <BehoIcon className="relative z-10 w-10 h-10 shrink-0 drop-shadow-[0_0_16px_rgba(235,186,74,0.45)]" />
            </span>
            <BehoWordmark
              size="md"
              showTagline={true}
              taglineText="Shop · Explore · Experience"
              className="text-left"
            />
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="hidden sm:inline text-xs text-white/60 whitespace-nowrap">
              {user.email}
            </span>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              disabled={signingOut}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-[10px] border border-white/[0.16] hover:border-[#e5be57]/60 bg-white/[0.03] hover:bg-white/[0.07] text-xs font-medium text-white/85 hover:text-white transition cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5 text-[#e5be57]" />
              <span>{signingOut ? 'Signing out…' : 'Sign out'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="relative z-10 max-w-[1060px] mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-10">
        {/* Hero Confirmation Panel — Under Construction & First-Priority Testing Guarantee */}
        <section
          aria-label="Early Access Priority Confirmation"
          className="relative rounded-[22px] border border-[#d4a84b]/70 px-6 sm:px-10 py-8 sm:py-10 overflow-hidden shadow-[0_32px_90px_rgba(0,0,0,0.85)] beho-auth-fade-rise"
          style={{
            background:
              'linear-gradient(180deg, rgba(28, 22, 14, 0.92) 0%, rgba(16, 13, 10, 0.96) 50%, rgba(11, 9, 7, 0.98) 100%)',
          }}
        >
          {/* Top & Bottom Breathing Gold Edge Flares */}
          <div
            aria-hidden="true"
            className="absolute inset-x-12 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#fff2be] to-transparent pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="beho-flare-breathe absolute left-1/2 -top-12 w-80 h-28 rounded-full pointer-events-none"
            style={{
              background:
                'radial-gradient(circle, rgba(236, 190, 82, 0.24) 0%, rgba(236, 190, 82, 0) 72%)',
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-12 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-[#fff3c4] to-transparent pointer-events-none"
          />

          <div className="relative z-10 max-w-[820px]">
            <div className="flex items-center gap-3 text-[11.5px] font-medium tracking-[0.2em] text-[#e5be57] uppercase">
              <CheckCircle2 className="w-4 h-4 text-[#e5be57] shrink-0" />
              <span>
                {newlyRegistered
                  ? 'Account Created · First-Priority Testing Reserved'
                  : 'Account Active · First-Priority Testing Reserved'}
              </span>
            </div>

            <h1 className="mt-4 font-['Outfit'] text-[30px] sm:text-[40px] font-bold tracking-[-0.025em] leading-[1.12] text-white text-balance">
              Thank you, {user.fullName}. You are first in line to experience BEHO Global.
            </h1>

            <p className="mt-4 text-[15px] sm:text-[16px] leading-[1.68] text-white/84">
              We are genuinely grateful that you created your account with us. The full{' '}
              <span className="text-white font-semibold">BEHO Global</span> platform is currently
              under final construction as our engineers and showroom designers polish every 3D
              experience before launch.
            </p>

            <p className="mt-3 text-[15px] sm:text-[16px] leading-[1.68] text-white/84">
              Your email{' '}
              <span className="text-[#f5d88a] font-medium underline decoration-[#e5be57]/40 underline-offset-4">
                {user.email}
              </span>{' '}
              has been saved and placed in our{' '}
              <span className="text-white font-semibold">First-Priority Testing Group</span>. You
              will receive an email notification to test the deployed platform immediately once
              construction is complete — <span className="text-white font-medium">even before public release</span>.
            </p>

            {/* Clean Unboxed Metadata Strip (Zero Pills) */}
            <div className="mt-7 pt-6 border-t border-white/[0.12] grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <p className="text-[11.5px] tracking-[0.12em] uppercase text-white/50">
                  Registered Email
                </p>
                <p className="mt-1 text-[14px] font-medium text-white flex items-center gap-2 break-all">
                  <Mail className="w-4 h-4 text-[#e5be57] shrink-0" />
                  <span>{user.email}</span>
                </p>
              </div>

              <div>
                <p className="text-[11.5px] tracking-[0.12em] uppercase text-white/50">
                  Priority Pass Reference
                </p>
                <p className="mt-1 text-[14px] font-mono-tech font-semibold text-[#f3d17a] tabular-nums">
                  {typeof user.priorityRank === 'number' && user.priorityRank > 0
                    ? `Priority #${user.priorityRank} · ${priorityCode}`
                    : priorityCode}
                </p>
              </div>

              <div>
                <p className="text-[11.5px] tracking-[0.12em] uppercase text-white/50">
                  Invitation Status
                </p>
                <p className="mt-1 text-[14px] font-medium text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>
                    {user.priorityStatus === 'invited'
                      ? 'Invited · First-Priority Test Access'
                      : user.priorityStatus === 'tested'
                      ? 'Verified Founding Tester'
                      : 'Confirmed · Pre-Release Priority'}
                  </span>
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Official "What is BEHO Global" Briefing Document */}
        <section
          aria-label="Official BEHO Global Briefing Document"
          className="relative rounded-[22px] border border-white/[0.12] bg-[#110f0c]/92 overflow-hidden shadow-[0_24px_70px_rgba(0,0,0,0.72)]"
        >
          {/* Document Header */}
          <div className="px-6 sm:px-10 py-6 border-b border-white/[0.1] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#e5be57] font-medium">
                <BookOpen className="w-4 h-4 shrink-0" />
                <span>Founding Member Briefing Document</span>
              </div>
              <h2 className="mt-1 font-['Outfit'] text-[22px] sm:text-[26px] font-semibold tracking-[-0.02em] text-white">
                Discover BEHO Global While We Prepare Your Access
              </h2>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[10px] border border-[#d4a84b]/45 bg-[#1b160e] hover:bg-[#241d12] text-xs font-medium text-[#f5d88a] transition cursor-pointer whitespace-nowrap self-start sm:self-auto"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Save / Print Brief</span>
            </button>
          </div>

          {/* Interactive Chapter Navigation Bar */}
          <div
            role="tablist"
            aria-label="BEHO Briefing Chapters"
            className="px-6 sm:px-10 border-b border-white/[0.1] flex items-center gap-6 overflow-x-auto no-scrollbar"
          >
            {BEHO_BRIEF_CHAPTERS.map((chapter) => {
              const isActive = chapter.id === activeChapter;
              return (
                <button
                  key={chapter.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveChapter(chapter.id)}
                  className={`relative py-4 text-[13.5px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive ? 'text-white' : 'text-white/50 hover:text-white/82'
                  }`}
                >
                  <span className="text-[#e5be57]/80 mr-1.5 font-mono-tech text-xs">
                    {chapter.number}.
                  </span>
                  {chapter.tabLabel}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-gradient-to-r from-[#cfa03d] via-[#fff2be] to-[#cfa03d]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Active Chapter Editorial Body */}
          <div key={currentChapter.id} className="px-6 sm:px-10 py-8 sm:py-9 beho-slide-copy-enter">
            <h3 className="font-['Outfit'] text-[22px] sm:text-[26px] font-semibold text-white tracking-[-0.015em]">
              {currentChapter.title}
            </h3>
            <p className="mt-3 text-[15px] leading-[1.7] text-white/80 max-w-[74ch]">
              {currentChapter.lead}
            </p>

            <div className="mt-7 grid grid-cols-1 md:grid-cols-3 gap-7 pt-6 border-t border-white/[0.08]">
              {currentChapter.points.map((pt, idx) => {
                const Icon =
                  idx === 0 ? Compass : idx === 1 ? Layers : Building2;
                return (
                  <article key={pt.heading} className="space-y-2.5">
                    <div className="flex items-center gap-2.5 text-[#e5be57]">
                      <Icon className="w-4 h-4 shrink-0" />
                      <h4 className="font-['Outfit'] text-[16px] font-semibold text-white">
                        {pt.heading}
                      </h4>
                    </div>
                    <p className="text-[13.5px] leading-[1.68] text-white/72">{pt.body}</p>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Complete Executive Reading Footer */}
          <div className="px-6 sm:px-10 py-5 border-t border-white/[0.08] bg-white/[0.02] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-white/60">
            <div className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-[#e5be57] shrink-0" />
              <span>
                Watch your inbox at <strong className="text-white/88">{user.email}</strong> — your
                private first-testing invitation will arrive automatically when deployment opens.
              </span>
            </div>
            <span className="whitespace-nowrap text-white/45">
              BEHO Global · Founding Tester Program
            </span>
          </div>
        </section>
      </main>
    </div>
  );
};

export default EarlyAccessPortal;
