import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Copy,
  Check,
  Terminal,
  Code2,
  Sparkles,
  ShieldCheck,
  Maximize2,
  Bookmark,
  BookmarkCheck,
  Volume2,
  VolumeX,
  Sun,
  Moon,
  Play,
  Pause,
  Lock,
  Unlock,
} from 'lucide-react';
import type { EasyComponentMeta } from '../../types/component';
import { motionTransitions } from '../../lib/motion-tokens';
import { cn, copyToClipboard } from '../../lib/utils';
import { useComponentSource } from '../../lib/source-loader';
import { useFocusTrap } from '../../lib/hooks/useFocusTrap';
import { DynamicIsland } from '../ui/DynamicIsland';
import { MagneticButton } from '../ui/MagneticButton';
import { SpotlightCard } from '../ui/SpotlightCard';
import { CursorFollower } from '../ui/CursorFollower';
import { ExpandableSearch } from '../ui/ExpandableSearch';
import { AnimatedTabs } from '../ui/AnimatedTabs';
import { FloatingActionDock } from '../ui/FloatingActionDock';
import { RevealCard } from '../ui/RevealCard';
import { SmoothAccordion } from '../ui/SmoothAccordion';
import { NotificationStack } from '../ui/NotificationStack';
import { MorphingDialog } from '../ui/MorphingDialog';
import { DotField } from '../ui/DotField';
import { InteractiveTimeline } from '../ui/InteractiveTimeline';
import { SmartComparison } from '../ui/SmartComparison';
import { ActivityFeed } from '../ui/ActivityFeed';
import { MetricHUD } from '../ui/MetricHUD';
import { CodeSnippetDeck } from '../ui/CodeSnippetDeck';
import { GlassNavbar } from '../ui/GlassNavbar';
import { Button } from '../ui/Button';
import {
  Form,
  FormItem,
  FormLabel,
  FormControl,
  FormDescription,
  Input,
  Select,
  Checkbox,
  Switch,
} from '../ui/Form';
import { Login } from '../ui/Login';
import { SignUp } from '../ui/SignUp';
import { FAQ } from '../ui/FAQ';
import { PaymentReceiptPrinter } from '../ui/PaymentReceiptPrinter';
import { ParticleDelete } from '../ui/ParticleDelete';
import { PullToRefresh } from '../ui/PullToRefresh';
import { AnimatedFileUpload } from '../ui/AnimatedFileUpload';
import { PaymentStatus } from '../ui/PaymentStatus';
import { UndoToast } from '../ui/UndoToast';
import { ExpandableDataRow } from '../ui/ExpandableDataRow';
import { ScrollProgressNav } from '../ui/ScrollProgressNav';
import { AnimatedNumber } from '../ui/AnimatedNumber';
import { SpotlightSearch } from '../ui/SpotlightSearch';
import { MorphingButton } from '../ui/MorphingButton';
import { DragToConfirm, type DragConfirmActionType, type DragConfirmSize } from '../ui/DragToConfirm';
import { PeekCard } from '../ui/PeekCard';
import { SelectionBasket } from '../ui/SelectionBasket';
import { FocusMode } from '../ui/FocusMode';
import { RocketPartyPopper } from '../ui/RocketPartyPopper';
import { BranchingSubmenu } from '../ui/BranchingSubmenu';
import { GravityParticleBurst } from '../ui/GravityParticleBurst';
import { LiquidRippleButton } from '../ui/LiquidRippleButton';
import { NeonEdgeButton } from '../ui/NeonEdgeButton';
import { OrbitalLoadingRing } from '../ui/OrbitalLoadingRing';
import { PillNavigation } from '../ui/PillNavigation';
import { TextScrambleDecoder } from '../ui/TextScrambleDecoder';
import { MacOSFolderCards } from '../ui/MacOSFolderCards';
import { IntroLoader } from '../ui/IntroLoader';
import { ThinkingOrb } from '../ui/ThinkingOrb';
import { PhotoBox } from '../ui/PhotoBox';
import { PackageBox } from '../ui/PackageBox';
import { StackedCards } from '../ui/StackedCards';
import { StoryCards } from '../ui/StoryCard';
import { AvatarStack } from '../ui/AvatarStack';
import { GlyphMatrix } from '../ui/GlyphMatrix';
import { MorphingIcon } from '../ui/MorphingIcon';
import { SpeedWarp } from '../ui/SpeedWarp';
import { SplitButton } from '../ui/SplitButton';
import {
  AIResponseLiveShowcase,
  AdvancedDataTableLiveShowcase,
  ChatLiveShowcase,
  AIAgentActivityLiveShowcase,
  DotShaderLiveShowcase,
  GlitchTextLiveShowcase,
  MeteorsLiveShowcase,
  RainbowButtonLiveShowcase,
  ScrollVelocityTextLiveShowcase,
  ShootingStarsLiveShowcase,
  SparklesCoreLiveShowcase,
  StickyPagesLiveShowcase,
} from './sections/NewComponentsShowcase';

export interface ComponentDetailModalProps {
  component: EasyComponentMeta | null;
  onClose: () => void;
  onSelectComponent?: (id: string) => void;
}

type TabType = 'preview' | 'usage' | 'install' | 'source' | 'api' | 'a11y';
type PkgManager = 'pnpm' | 'npm' | 'yarn' | 'bun';

const AVATAR_STACK_DEMO_ITEMS = [
  { id: 1, src: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80', name: 'Elena Rostova', alt: 'Elena' },
  { id: 2, src: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80', name: 'Marcus Chen', alt: 'Marcus' },
  { id: 3, src: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80', name: 'Sarah Miller', alt: 'Sarah' },
  { id: 4, src: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80', name: 'David Kim', alt: 'David' },
  { id: 5, src: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80', name: 'Aria Taylor', alt: 'Aria' },
  { id: 6, src: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80', name: 'James Wilson', alt: 'James' },
];

const AvatarStackShowcase: React.FC = () => {
  const [size, setSize] = useState<'sm' | 'md' | 'lg' | 'xl'>('lg');
  const [overlap, setOverlap] = useState<'sm' | 'md' | 'lg'>('md');
  const [max, setMax] = useState<number>(5);

  return (
    <div className="py-8 flex flex-col items-center justify-center gap-6 w-full max-w-lg mx-auto">
      <div className="p-6 sm:p-8 rounded-2xl bg-surface border border-border flex items-center justify-center min-h-[140px] w-full shadow-inner">
        <AvatarStack
          avatars={AVATAR_STACK_DEMO_ITEMS}
          size={size}
          overlap={overlap}
          max={max}
          showTooltip={true}
          showCount={true}
        />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 text-xs">
        <div className="flex items-center gap-1 bg-surface-raised border border-[#222222] p-1 rounded-xl">
          <span className="px-2 font-mono text-[10px] text-text-subtle">Size:</span>
          {(['sm', 'md', 'lg', 'xl'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSize(s)}
              className={cn(
                'px-2 py-0.5 rounded-lg font-medium transition-colors',
                size === s ? 'bg-white text-black font-semibold' : 'text-text-secondary hover:text-white'
              )}
            >
              {s.toUpperCase()}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 bg-surface-raised border border-[#222222] p-1 rounded-xl">
          <span className="px-2 font-mono text-[10px] text-text-subtle">Overlap:</span>
          {(['sm', 'md', 'lg'] as const).map((o) => (
            <button
              key={o}
              type="button"
              onClick={() => setOverlap(o)}
              className={cn(
                'px-2 py-0.5 rounded-lg font-medium transition-colors',
                overlap === o ? 'bg-white text-black font-semibold' : 'text-text-secondary hover:text-white'
              )}
            >
              {o.toUpperCase()}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 bg-surface-raised border border-[#222222] p-1 rounded-xl">
          <span className="px-2 font-mono text-[10px] text-text-subtle">Max:</span>
          {[3, 4, 5, 6].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMax(m)}
              className={cn(
                'px-2 py-0.5 rounded text-xs font-mono transition-colors',
                max === m ? 'bg-white text-black font-semibold' : 'text-text-secondary hover:text-white'
              )}
            >
              {m}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

const GlyphMatrixShowcase: React.FC = () => {
  const [color, setColor] = useState('#00FF66');
  const [speed, setSpeed] = useState(1.2);
  const [isPaused, setIsPaused] = useState(false);

  const colors = [
    { name: 'Matrix Green', value: '#00FF66' },
    { name: 'Cyber Cyan', value: '#00E5FF' },
    { name: 'Neon Pink', value: '#FF007F' },
    { name: 'Amber Gold', value: '#FFB000' },
  ];

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col gap-4">
      <div className="relative h-[340px] sm:h-[400px] w-full overflow-hidden rounded-2xl border border-border bg-background shadow-2xl">
        <GlyphMatrix
          color={color}
          headColor="#FFFFFF"
          speed={speed}
          paused={isPaused}
          interactive={true}
          className="absolute inset-0 h-full w-full"
        >
          <div className="relative z-10 flex h-full flex-col items-center justify-center text-center px-4 pointer-events-none">
            <h3 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight font-mono">
              Wake up, Neo...
            </h3>
            <p className="text-xs sm:text-sm mt-3 font-mono px-3 py-1 rounded-full bg-black/60 border border-white/10 backdrop-blur-xs text-white/80">
              Interactive Canvas • Move cursor to scatter glyphs
            </p>
          </div>
        </GlyphMatrix>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-surface border border-border">
        <div className="flex items-center gap-2">
          <span className="text-xs text-text-subtle font-mono">Color:</span>
          {colors.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => setColor(c.value)}
              className={cn(
                'w-5 h-5 rounded-full border-2 transition-transform',
                color === c.value ? 'scale-110 border-white ring-2 ring-white/20' : 'border-transparent opacity-70 hover:opacity-100'
              )}
              style={{ backgroundColor: c.value }}
              title={c.name}
            />
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsPaused(!isPaused)}
            className="px-2.5 py-1 rounded-lg bg-surface-raised border border-[#222222] text-xs font-mono text-text-primary hover:bg-[#1A1A1A] transition-colors"
          >
            {isPaused ? '▶ Resume' : '⏸ Pause'}
          </button>
          <div className="flex items-center gap-2">
            <span className="text-xs text-text-subtle font-mono">Speed:</span>
            {[0.8, 1.2, 2.0].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSpeed(s)}
                className={cn(
                  'px-2 py-0.5 rounded text-xs font-mono transition-colors',
                  speed === s ? 'bg-white text-black font-semibold' : 'text-text-secondary hover:text-white'
                )}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const MorphingIconShowcase: React.FC = () => {
  const [activeBookmark, setActiveBookmark] = useState(false);
  const [activeAudio, setActiveAudio] = useState(false);
  const [activeTheme, setActiveTheme] = useState(false);
  const [activeMedia, setActiveMedia] = useState(false);
  const [activeLock, setActiveLock] = useState(false);
  const [isCtaActive, setIsCtaActive] = useState(false);

  return (
    <div className="py-10 flex flex-col items-center justify-center gap-7 w-full max-w-md mx-auto select-none">
      {/* Primary Interactive Action Button */}
      <button
        type="button"
        onClick={() => setIsCtaActive((prev) => !prev)}
        className="px-5 py-2.5 rounded-full bg-surface border border-border hover:border-[#3A3A3A] flex items-center gap-2.5 text-xs font-medium text-white transition-all duration-200 active:scale-95 shadow-xs cursor-pointer group"
      >
        <MorphingIcon
          active={isCtaActive}
          from={<Bookmark className="w-4 h-4 text-text-subtle group-hover:text-white transition-colors" />}
          to={<BookmarkCheck className="w-4 h-4 text-emerald-400" />}
          size={16}
        />
        <span>{isCtaActive ? 'Saved to Collection' : 'Save to Collection'}</span>
      </button>

      {/* Minimal Floating Action Strip */}
      <div className="flex items-center gap-1.5 p-2 rounded-2xl bg-surface/90 border border-border backdrop-blur-md shadow-lg">
        {/* Bookmark */}
        <button
          type="button"
          onClick={() => setActiveBookmark((prev) => !prev)}
          className={cn(
            'p-3 rounded-xl transition-all duration-200 active:scale-90 cursor-pointer',
            activeBookmark
              ? 'bg-surface-raised text-emerald-400 border border-[#222222] shadow-xs'
              : 'text-text-subtle hover:text-white hover:bg-surface-raised/60 border border-transparent'
          )}
          title={activeBookmark ? 'Saved' : 'Bookmark'}
          aria-label="Toggle Bookmark"
        >
          <MorphingIcon
            active={activeBookmark}
            from={<Bookmark className="w-5 h-5" />}
            to={<BookmarkCheck className="w-5 h-5 text-emerald-400" />}
            size={20}
          />
        </button>

        {/* Audio */}
        <button
          type="button"
          onClick={() => setActiveAudio((prev) => !prev)}
          className={cn(
            'p-3 rounded-xl transition-all duration-200 active:scale-90 cursor-pointer',
            activeAudio
              ? 'bg-surface-raised text-rose-400 border border-[#222222] shadow-xs'
              : 'text-text-subtle hover:text-white hover:bg-surface-raised/60 border border-transparent'
          )}
          title={activeAudio ? 'Muted' : 'Sound On'}
          aria-label="Toggle Audio"
        >
          <MorphingIcon
            active={activeAudio}
            from={<Volume2 className="w-5 h-5" />}
            to={<VolumeX className="w-5 h-5 text-rose-400" />}
            size={20}
          />
        </button>

        {/* Theme */}
        <button
          type="button"
          onClick={() => setActiveTheme((prev) => !prev)}
          className={cn(
            'p-3 rounded-xl transition-all duration-200 active:scale-90 cursor-pointer',
            activeTheme
              ? 'bg-surface-raised text-sky-400 border border-[#222222] shadow-xs'
              : 'text-text-subtle hover:text-white hover:bg-surface-raised/60 border border-transparent'
          )}
          title={activeTheme ? 'Dark Mode' : 'Light Mode'}
          aria-label="Toggle Theme"
        >
          <MorphingIcon
            active={activeTheme}
            from={<Sun className="w-5 h-5 text-amber-400" />}
            to={<Moon className="w-5 h-5 text-sky-400" />}
            size={20}
          />
        </button>

        {/* Media */}
        <button
          type="button"
          onClick={() => setActiveMedia((prev) => !prev)}
          className={cn(
            'p-3 rounded-xl transition-all duration-200 active:scale-90 cursor-pointer',
            activeMedia
              ? 'bg-surface-raised text-emerald-400 border border-[#222222] shadow-xs'
              : 'text-text-subtle hover:text-white hover:bg-surface-raised/60 border border-transparent'
          )}
          title={activeMedia ? 'Playing' : 'Paused'}
          aria-label="Toggle Playback"
        >
          <MorphingIcon
            active={activeMedia}
            from={<Play className="w-5 h-5" />}
            to={<Pause className="w-5 h-5 text-emerald-400" />}
            size={20}
          />
        </button>

        {/* Lock */}
        <button
          type="button"
          onClick={() => setActiveLock((prev) => !prev)}
          className={cn(
            'p-3 rounded-xl transition-all duration-200 active:scale-90 cursor-pointer',
            activeLock
              ? 'bg-surface-raised text-amber-400 border border-[#222222] shadow-xs'
              : 'text-text-subtle hover:text-white hover:bg-surface-raised/60 border border-transparent'
          )}
          title={activeLock ? 'Unlocked' : 'Locked'}
          aria-label="Toggle Lock"
        >
          <MorphingIcon
            active={activeLock}
            from={<Lock className="w-5 h-5" />}
            to={<Unlock className="w-5 h-5 text-amber-400" />}
            size={20}
          />
        </button>
      </div>

      {/* Minimal Status Hint */}
      <span className="text-[11px] font-mono text-text-subtle flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        Click any action to trigger spring rotation & morph
      </span>
    </div>
  );
};

const SpeedWarpShowcase: React.FC = () => {
  const [speed, setSpeed] = useState(28);
  const [starCount, setStarCount] = useState(650);

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col gap-4">
      <div className="relative h-[340px] sm:h-[400px] w-full overflow-hidden rounded-2xl border border-border bg-background shadow-2xl">
        <SpeedWarp
          speed={speed}
          starCount={starCount}
          className="absolute inset-0 h-full w-full"
        />
        <div className="relative z-10 flex h-full flex-col items-center justify-center text-center px-4 pointer-events-none">
          <h3 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            Engage Warp Drive
          </h3>
          <p className="text-xs sm:text-sm mt-3 font-mono px-3 py-1 rounded-full bg-black/60 border border-white/10 backdrop-blur-xs text-white/80">
            3D Perspective Hyperspace Simulation • {starCount} Stars
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-surface border border-border">
        <div className="flex items-center gap-2">
          <span className="text-xs text-text-subtle font-mono">Warp Speed:</span>
          {[12, 28, 48, 70].map((s, idx) => (
            <button
              key={s}
              type="button"
              onClick={() => setSpeed(s)}
              className={cn(
                'px-2.5 py-1 rounded-lg text-xs font-mono transition-colors',
                speed === s ? 'bg-white text-black font-semibold' : 'text-text-secondary hover:text-white'
              )}
            >
              Warp {idx + 1}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-text-subtle font-mono">Star Density:</span>
          {[300, 650, 1000].map((count) => (
            <button
              key={count}
              type="button"
              onClick={() => setStarCount(count)}
              className={cn(
                'px-2 py-0.5 rounded text-xs font-mono transition-colors',
                starCount === count ? 'bg-white text-black font-semibold' : 'text-text-secondary hover:text-white'
              )}
            >
              {count}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

const SplitButtonShowcase: React.FC = () => {
  return (
    <div className="py-8 flex flex-wrap items-center justify-center gap-4 w-full max-w-xl mx-auto">
      {/* Primary Split Button */}
      <SplitButton
        label="Deploy"
        variant="primary"
        size="md"
        options={[
          { value: 'preview', label: 'Deploy Preview' },
          { value: 'staging', label: 'Deploy Staging' },
          { value: 'rollback', label: 'Rollback Build' },
        ]}
      />

      {/* Secondary Split Button */}
      <SplitButton
        label="Save Draft"
        variant="secondary"
        size="md"
        options={[
          { value: 'publish', label: 'Publish now' },
          { value: 'schedule', label: 'Schedule post' },
          { value: 'export', label: 'Export JSON' },
        ]}
      />

      {/* Danger Split Button */}
      <SplitButton
        label="Delete"
        variant="danger"
        size="md"
        options={[
          { value: 'archive', label: 'Archive instead' },
          { value: 'purge', label: 'Hard purge' },
        ]}
      />
    </div>
  );
};


const AnimatedNumberShowcase: React.FC = () => {
  const [revenue, setRevenue] = useState(12450);
  const [growth, setGrowth] = useState(24.5);
  const [isLiveTicker, setIsLiveTicker] = useState(false);

  useEffect(() => {
    if (!isLiveTicker) return;
    const interval = setInterval(() => {
      setRevenue((prev) => prev + Math.floor(Math.random() * 350) + 50);
      setGrowth((prev) => parseFloat((prev + (Math.random() * 0.4 - 0.15)).toFixed(1)));
    }, 1800);
    return () => clearInterval(interval);
  }, [isLiveTicker]);

  return (
    <div className="py-6 w-full max-w-lg mx-auto space-y-4 select-none px-2">
      {/* Top Main Hero Metric */}
      <div className="p-6 sm:p-8 rounded-2xl bg-surface border border-border text-center space-y-3 shadow-xs">
        <span className="text-[11px] font-mono uppercase tracking-wider text-text-subtle">Live Production ARR</span>
        <div className="text-4xl sm:text-5xl font-bold font-mono tracking-tight text-text-primary flex items-center justify-center">
          <AnimatedNumber value={revenue} prefix="$" useGrouping />
        </div>
        <div className="flex items-center justify-center gap-2 text-xs font-mono text-emerald-400">
          <span>+</span>
          <AnimatedNumber value={growth} suffix="%" decimals={1} />
          <span className="text-text-subtle">annualized expansion</span>
        </div>
      </div>

      {/* Interactive Controls Bar */}
      <div className="p-3.5 rounded-xl bg-surface-raised border border-border space-y-3">
        <div className="text-xs font-medium text-text-primary flex items-center justify-between">
          <span className="text-[11px] font-mono text-text-subtle">Live Playground</span>
          <button
            type="button"
            onClick={() => setIsLiveTicker(!isLiveTicker)}
            className={cn(
              'px-2.5 py-1 rounded-md text-[10px] font-mono border transition-colors flex items-center gap-1.5 cursor-pointer',
              isLiveTicker
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                : 'bg-surface border-border text-text-secondary hover:text-white'
            )}
          >
            <span className={cn('w-1.5 h-1.5 rounded-full', isLiveTicker ? 'bg-emerald-400 animate-pulse' : 'bg-[#6B6B6B]')} />
            {isLiveTicker ? 'Ticker Active' : 'Simulate Ticker'}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setRevenue((prev) => prev + 1000)}
            className="px-3 py-1.5 rounded-lg bg-surface hover:bg-surface-raised border border-border hover:border-border-hover text-xs font-mono text-text-primary transition-colors text-center cursor-pointer"
          >
            +$1,000
          </button>
          <button
            type="button"
            onClick={() => setRevenue((prev) => Math.max(100, prev - 500))}
            className="px-3 py-1.5 rounded-lg bg-surface hover:bg-surface-raised border border-border hover:border-border-hover text-xs font-mono text-text-primary transition-colors text-center cursor-pointer"
          >
            -$500
          </button>
          <button
            type="button"
            onClick={() => setRevenue(Math.floor(Math.random() * 88000) + 12000)}
            className="px-3 py-1.5 rounded-lg bg-surface hover:bg-surface-raised border border-border hover:border-border-hover text-xs font-mono text-text-primary transition-colors text-center cursor-pointer"
          >
            Randomize
          </button>
          <button
            type="button"
            onClick={() => {
              setRevenue(12450);
              setGrowth(24.5);
            }}
            className="px-3 py-1.5 rounded-lg bg-surface hover:bg-surface-raised border border-border hover:border-border-hover text-xs font-mono text-text-subtle hover:text-white transition-colors text-center cursor-pointer"
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  );
};

const ScrollProgressNavShowcase: React.FC = () => {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const sections = [
    { id: 'sec-overview-modal', index: '01', label: 'Overview' },
    { id: 'sec-architecture-modal', index: '02', label: 'Architecture' },
    { id: 'sec-components-modal', index: '03', label: 'Components' },
    { id: 'sec-telemetry-modal', index: '04', label: 'Telemetry' },
    { id: 'sec-pricing-modal', index: '05', label: 'Pricing' },
  ];

  return (
    <div className="w-full max-w-xl mx-auto space-y-4">
      <div className="flex items-center justify-between px-1 text-xs text-text-subtle font-mono">
        <span>Simulated Scroll Viewport</span>
        <span>Scroll or click pills to test navigation</span>
      </div>

      {/* Simulated Scrollable Container */}
      <div className="relative rounded-2xl border border-border bg-surface overflow-hidden shadow-md">
        {/* Floating / Sticky Nav inside container */}
        <div className="p-3 sticky top-0 z-30 bg-surface/90 backdrop-blur-md border-b border-border flex justify-center">
          <ScrollProgressNav
            mode="inline"
            sections={sections}
            containerRef={containerRef}
          />
        </div>

        {/* Scrollable Content Body */}
        <div
          ref={containerRef}
          className="h-[300px] overflow-y-auto p-5 space-y-6 scroll-smooth"
        >
          <div id="sec-overview-modal" className="p-5 rounded-xl bg-surface-raised border border-border space-y-2">
            <span className="text-[10px] font-mono text-white/50 uppercase">01 Overview</span>
            <h4 className="text-sm font-semibold text-text-primary">Edge First Motion Architecture</h4>
            <p className="text-xs text-text-secondary leading-relaxed">
              EasyUI is engineered from the ground up for minimal latency, zero-jank spring physics, and Apple-grade micro interactions.
            </p>
          </div>

          <div id="sec-architecture-modal" className="p-5 rounded-xl bg-surface-raised border border-border space-y-2">
            <span className="text-[10px] font-mono text-white/50 uppercase">02 Architecture</span>
            <h4 className="text-sm font-semibold text-text-primary">Monochrome Slate Design Tokens</h4>
            <p className="text-xs text-text-secondary leading-relaxed">
              Strict grayscale elevation hierarchy using #050505 canvas, #0E0E0E surface, and calibrated 1px #1F1F1F borders.
            </p>
          </div>

          <div id="sec-components-modal" className="p-5 rounded-xl bg-surface-raised border border-border space-y-2">
            <span className="text-[10px] font-mono text-white/50 uppercase">03 Components</span>
            <h4 className="text-sm font-semibold text-text-primary">44 Production UI Elements</h4>
            <p className="text-xs text-text-secondary leading-relaxed">
              Every component supports keyboard shortcuts, touch gestures, screen-reader semantics, and prefers-reduced-motion.
            </p>
          </div>

          <div id="sec-telemetry-modal" className="p-5 rounded-xl bg-surface-raised border border-border space-y-2">
            <span className="text-[10px] font-mono text-white/50 uppercase">04 Telemetry</span>
            <h4 className="text-sm font-semibold text-text-primary">Real-Time Event Streams</h4>
            <p className="text-xs text-text-secondary leading-relaxed">
              Sub-millisecond latency tracking and automated canary deployments across 32 regional edge nodes worldwide.
            </p>
          </div>

          <div id="sec-pricing-modal" className="p-5 rounded-xl bg-surface-raised border border-border space-y-2">
            <span className="text-[10px] font-mono text-white/50 uppercase">05 Pricing</span>
            <h4 className="text-sm font-semibold text-text-primary">Open Source & Free Forever</h4>
            <p className="text-xs text-text-secondary leading-relaxed">
              Install any component with the CLI. No subscriptions, no lock-in, 100% copy-pasteable TypeScript code.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const SelectionBasketShowcase: React.FC = () => {
  const [selectedIds, setSelectedIds] = useState<string[]>(['item-1', 'item-3']);
  const items = [
    { id: 'item-1', name: 'invoice_oct_2026.pdf', size: '2.4 MB', type: 'PDF' },
    { id: 'item-2', name: 'design_system_tokens.json', size: '84 KB', type: 'JSON' },
    { id: 'item-3', name: 'customer_churn_analytics.csv', size: '1.8 MB', type: 'CSV' },
    { id: 'item-4', name: 'production_ssl_certificates.pem', size: '12 KB', type: 'KEY' },
  ];

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedIds.length === items.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(items.map((i) => i.id));
    }
  };

  return (
    <div className="relative w-full max-w-xl mx-auto min-h-[340px] pb-16 p-4 rounded-2xl border border-border bg-surface flex flex-col justify-between select-none shadow-md">
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1 text-xs text-text-subtle font-mono">
          <span>Select items to trigger bottom toolbar</span>
          <button
            type="button"
            onClick={handleSelectAll}
            className="text-[11px] text-text-secondary hover:text-white transition-colors underline underline-offset-2 cursor-pointer"
          >
            {selectedIds.length === items.length ? 'Deselect All' : 'Select All'}
          </button>
        </div>

        <div className="space-y-1.5">
          {items.map((item) => {
            const isChecked = selectedIds.includes(item.id);
            return (
              <div
                key={item.id}
                onClick={() => toggleSelect(item.id)}
                className={cn(
                  'flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer',
                  isChecked
                    ? 'bg-surface-raised border-border-hover text-white shadow-xs'
                    : 'bg-surface border-border text-text-secondary hover:bg-surface-raised hover:text-text-primary'
                )}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      'w-4 h-4 rounded border flex items-center justify-center transition-colors',
                      isChecked
                        ? 'bg-[#FAFAFA] border-[#FAFAFA] text-[#050505]'
                        : 'border-border bg-surface-raised'
                    )}
                  >
                    {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                  <span className="text-xs font-mono">{item.name}</span>
                </div>
                <div className="flex items-center gap-2 text-[10px] font-mono text-text-subtle">
                  <span>{item.type}</span>
                  <span>·</span>
                  <span>{item.size}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Docked Selection Basket in contained mode */}
      <SelectionBasket
        mode="contained"
        selectedCount={selectedIds.length}
        totalCount={items.length}
        onClearSelection={() => setSelectedIds([])}
        onSelectAll={handleSelectAll}
      />
    </div>
  );
};

const SpotlightSearchShowcase: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="py-8 w-full max-w-md mx-auto flex flex-col items-center gap-4">
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="px-4 py-2.5 rounded-xl bg-surface hover:bg-surface-raised border border-border text-xs font-mono text-text-primary flex items-center gap-3 transition-colors hover:border-border-hover shadow-md cursor-pointer"
      >
        <span>Press</span>
        <kbd className="px-1.5 py-0.5 rounded bg-surface-raised border border-border text-white">⌘K</kbd>
        <span>or click to open Spotlight Search</span>
      </button>
      <p className="text-xs text-text-subtle font-mono">Keyboard-driven overlay with instant fuzzy filter and smooth spring highlight</p>
      <SpotlightSearch
        open={isOpen}
        onOpenChange={setIsOpen}
      />
    </div>
  );
};

const DragToConfirmShowcase: React.FC = () => {
  const [actionType, setActionType] = useState<DragConfirmActionType>('delete');
  const [size, setSize] = useState<DragConfirmSize>('md');
  const [statusText, setStatusText] = useState<string | null>(null);
  const [key, setKey] = useState(0);

  const presets: Record<
    DragConfirmActionType,
    { label: string; confirmedLabel: string; title: string; desc: string }
  > = {
    delete: {
      title: 'Destructive Action',
      label: 'Slide to delete database →',
      confirmedLabel: 'Database Deleted ✓',
      desc: 'Protects critical databases with explicit drag confirmation',
    },
    confirm: {
      title: 'Deployment Release',
      label: 'Slide to confirm release →',
      confirmedLabel: 'Production Deployed ✓',
      desc: 'High-stakes multi-region deployments with spring tactile slider',
    },
    unlock: {
      title: 'Access Security',
      label: 'Slide to unlock vault →',
      confirmedLabel: 'Vault Unlocked ✓',
      desc: 'Safeguards privileged API credentials and hardware tokens',
    },
    archive: {
      title: 'Archive Project',
      label: 'Slide to archive project →',
      confirmedLabel: 'Project Archived ✓',
      desc: 'Bulk state transitions with elastic snapback resistance',
    },
    submit: {
      title: 'Transfer Funds',
      label: 'Slide to transfer funds →',
      confirmedLabel: 'Transfer Completed ✓',
      desc: 'Financial payments and irrevocable wire settlements',
    },
    continue: {
      title: 'Proceed Step',
      label: 'Slide to continue →',
      confirmedLabel: 'Step Completed ✓',
      desc: 'Multi-step provisioning wizards and deployment checks',
    },
  };

  const currentPreset = presets[actionType] || presets.delete;

  return (
    <div className="w-full max-w-lg mx-auto py-6 sm:py-8 space-y-5">
      {/* Control Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 p-2 rounded-2xl bg-neutral-100/80 dark:bg-surface border border-neutral-200/80 dark:border-border text-xs">
        {/* Archetype selector */}
        <div className="flex items-center gap-1 overflow-x-auto p-0.5 max-w-full">
          {(['delete', 'confirm', 'unlock', 'archive', 'submit'] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => {
                setActionType(type);
                setStatusText(null);
                setKey((k) => k + 1);
              }}
              className={cn(
                'px-2.5 py-1 rounded-lg font-medium transition-all cursor-pointer capitalize text-[11px]',
                actionType === type
                  ? 'bg-white dark:bg-surface-raised text-text-primary shadow-xs border border-neutral-200/80 dark:border-border'
                  : 'text-text-muted hover:text-text-primary'
              )}
            >
              {type}
            </button>
          ))}
        </div>

        {/* Size selector */}
        <div className="flex items-center gap-1 border-t sm:border-t-0 sm:border-l border-neutral-200/70 dark:border-border pt-1.5 sm:pt-0 sm:pl-2">
          {(['sm', 'md', 'lg'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setSize(s);
                setKey((k) => k + 1);
              }}
              className={cn(
                'px-2 py-0.5 rounded-md font-mono transition-all cursor-pointer text-[10px] uppercase',
                size === s
                  ? 'bg-text-primary text-background font-semibold shadow-xs'
                  : 'text-text-muted hover:text-text-primary'
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Main Drag Slider Interactive Card */}
      <div className="p-6 sm:p-8 rounded-2xl border border-neutral-200/80 dark:border-border bg-white dark:bg-[#121214] shadow-xs flex flex-col items-center justify-center gap-4 min-h-[160px] transition-colors">
        <div className="w-full max-w-sm flex justify-center">
          <DragToConfirm
            key={`${actionType}-${size}-${key}`}
            actionType={actionType}
            size={size}
            label={currentPreset.label}
            confirmedLabel={currentPreset.confirmedLabel}
            onConfirm={() => {
              setStatusText(`Confirmed: ${currentPreset.title}`);
            }}
            onReset={() => {
              setStatusText(null);
            }}
          />
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-text-muted pt-1">
          {statusText ? (
            <span className="text-emerald-600 dark:text-emerald-400 font-medium">
              {statusText}
            </span>
          ) : (
            <span>Drag slider or press Enter / Space to trigger</span>
          )}
        </div>
      </div>

      {/* Reset & Status Bar */}
      <div className="flex items-center justify-between text-xs text-text-muted px-1 font-mono">
        <span className="truncate pr-2">{currentPreset.desc}</span>
        <button
          type="button"
          onClick={() => {
            setStatusText(null);
            setKey((k) => k + 1);
          }}
          className="hover:text-text-primary underline underline-offset-2 transition-colors cursor-pointer shrink-0"
        >
          Reset
        </button>
      </div>
    </div>
  );
};

export const ComponentDetailModal: React.FC<ComponentDetailModalProps> = ({
  component,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('preview');
  const { sourceCode: loadedSourceCode } = useComponentSource(
    component?.id || '',
    activeTab === 'source' || activeTab === 'install'
  );
  const effectiveSourceCode = loadedSourceCode || component?.sourceCode || '';
  const modalRef = useFocusTrap<HTMLDivElement>({ isOpen: Boolean(component), onClose });
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [isFullscreenPreview, setIsFullscreenPreview] = useState(false);
  const [installMode, setInstallMode] = useState<'cli' | 'manual'>('cli');
  const [pkgManager, setPkgManager] = useState<PkgManager>('pnpm');

  useEffect(() => {
    if (component) {
      setActiveTab('preview');
      setIsFullscreenPreview(false);
      setInstallMode('cli');
    }
  }, [component]);

  useEffect(() => {
    if (!component) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isFullscreenPreview) {
          setIsFullscreenPreview(false);
          return;
        }
        onClose();
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [component, onClose, isFullscreenPreview]);

  if (!component) return null;

  const handleCopy = (text: string, label: string) => {
    copyToClipboard(text);
    setCopiedCode(label);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const getInstallDepCommand = () => {
    const deps = component.dependencies || [];
    if (deps.length === 0) return '';
    const depStr = deps.join(' ');
    switch (pkgManager) {
      case 'npm':
        return `npm install ${depStr}`;
      case 'yarn':
        return `yarn add ${depStr}`;
      case 'bun':
        return `bun add ${depStr}`;
      case 'pnpm':
      default:
        return `pnpm add ${depStr}`;
    }
  };

  const tabs: Array<{ id: TabType; label: string }> = [
    { id: 'preview', label: 'Preview' },
    { id: 'usage', label: 'Usage' },
    { id: 'install', label: 'Installation' },
    { id: 'source', label: 'Source' },
    { id: 'api', label: 'Props API' },
    { id: 'a11y', label: 'Accessibility' },
  ];

  const renderInteractiveDemo = () => {
    switch (component.id) {
      case 'ai-response':
        return <AIResponseLiveShowcase />;
      case 'advanced-data-table':
        return <AdvancedDataTableLiveShowcase />;
      case 'chat':
        return <ChatLiveShowcase />;
      case 'ai-agent-activity':
        return <AIAgentActivityLiveShowcase />;
      case 'interactive-timeline':
        return (
          <div className="w-full">
            <InteractiveTimeline
              items={[
                {
                  id: 'step-1',
                  title: 'Build & Tree-Shaking Verification',
                  timestamp: '10:42 AM · 48s',
                  status: 'completed',
                  tag: 'CI/CD',
                  commitHash: '9f8a12bc',
                  description: 'Production bundle analyzed with zero unreferenced dead code. All chunks under budget.',
                  metrics: [
                    { label: 'Bundle Size', value: '142 KB' },
                    { label: 'Tree Shake', value: '99.4%' },
                    { label: 'Chunks', value: '8 total' },
                  ],
                  author: { name: 'Alex Rivera', role: 'Staff Eng' },
                },
                {
                  id: 'step-2',
                  title: 'Global Edge Layer Replication',
                  timestamp: '10:43 AM · In Progress',
                  status: 'in-progress',
                  tag: 'Infra',
                  commitHash: 'a81d4e77',
                  description: 'Replicating immutable build layers across 32 regional edge locations worldwide.',
                  metrics: [
                    { label: 'Active Edge Nodes', value: '28 / 32' },
                    { label: 'Edge Latency', value: '12 ms' },
                  ],
                  author: { name: 'Infra Bot', role: 'Automated' },
                },
                {
                  id: 'step-3',
                  title: 'Synthetic Canary Smoke Suite',
                  timestamp: 'Pending · 120s est',
                  status: 'pending',
                  tag: 'QA',
                  description: 'Executes 400 parallel headless browser journeys verifying checkout, auth, and webhooks.',
                },
                {
                  id: 'step-4',
                  title: 'Atomic DNS Traffic Cutover',
                  timestamp: 'Pending',
                  status: 'pending',
                  tag: 'DNS',
                  description: 'Zero-downtime blue/green routing switch to the freshly certified edge release.',
                },
              ]}
              defaultSelectedId="step-2"
            />
          </div>
        );
      case 'smart-comparison':
        return (
          <div className="w-full">
            <SmartComparison
              plans={[
                {
                  id: 'hobby',
                  name: 'Hobby',
                  tagline: 'Ideal for prototyping & indie hackers',
                  price: '$0',
                  billingPeriod: 'mo',
                  ctaText: 'Deploy Free',
                },
                {
                  id: 'pro',
                  name: 'Pro Team',
                  tagline: 'High concurrency & edge bandwidth',
                  price: '$29',
                  billingPeriod: 'mo',
                  featured: true,
                  badge: 'Popular',
                  ctaText: 'Start 14-Day Trial',
                },
                {
                  id: 'enterprise',
                  name: 'Enterprise',
                  tagline: 'Dedicated compliance & custom SLAs',
                  price: '$249',
                  billingPeriod: 'mo',
                  ctaText: 'Contact Sales',
                },
              ]}
              categories={[
                {
                  id: 'compute',
                  title: 'Compute & Edge Performance',
                  features: [
                    {
                      id: 'concurrency',
                      name: 'Serverless Concurrency',
                      description: 'Simultaneous function invocations across regions',
                      values: { hobby: '10 nodes', pro: '250 nodes', enterprise: 'Unlimited' },
                    },
                    {
                      id: 'edge_routes',
                      name: 'Global Edge Routing',
                      description: 'Low-latency routing from 300+ PoPs worldwide',
                      values: { hobby: false, pro: true, enterprise: true },
                    },
                    {
                      id: 'warm_standby',
                      name: '0ms Cold Start Standby',
                      description: 'Keeps microVMs warm in background',
                      values: { hobby: false, pro: false, enterprise: true },
                    },
                  ],
                },
                {
                  id: 'security',
                  title: 'Security & Governance',
                  features: [
                    {
                      id: 'sso',
                      name: 'SAML / Okta SSO',
                      description: 'Enterprise identity provider federation',
                      values: { hobby: false, pro: true, enterprise: true },
                    },
                    {
                      id: 'audit_logs',
                      name: 'Immutable Audit Logs',
                      description: 'Cryptographically verified audit trail retention',
                      values: { hobby: '7 days', pro: '90 days', enterprise: '7 years' },
                    },
                    {
                      id: 'custom_domains',
                      name: 'Custom SSL Domains',
                      values: { hobby: '3', pro: '50', enterprise: 'Unlimited' },
                    },
                  ],
                },
              ]}
            />
          </div>
        );
      case 'activity-feed':
        return (
          <div className="w-full">
            <ActivityFeed
              events={[
                {
                  id: 'evt-1',
                  type: 'deploy',
                  status: 'success',
                  title: 'Production release v2.4.0 verified',
                  timestamp: '2 mins ago',
                  duration: '380ms',
                  traceId: 'trc_98fa20',
                  description: 'All 32 edge clusters updated. Zero errors encountered.',
                  actor: { name: 'CI Pipeline', email: 'ci@easyui.dev' },
                  payload: { version: '2.4.0', sha: '8f3b2a', regions: ['iad1', 'sfo1', 'fra1'] },
                },
                {
                  id: 'evt-2',
                  type: 'security',
                  status: 'warning',
                  title: 'Token rotation required for API key',
                  timestamp: '14 mins ago',
                  duration: '12ms',
                  traceId: 'trc_77b31c',
                  description: 'Secret key has exceeded 90-day recommended rotation window.',
                  actor: { name: 'Security Guard' },
                  payload: { keyId: 'key_prod_8819', ageDays: 92, action: 'notify' },
                },
                {
                  id: 'evt-3',
                  type: 'api',
                  status: 'success',
                  title: 'POST /v1/chat/completions 200 OK',
                  timestamp: '28 mins ago',
                  duration: '22ms',
                  traceId: 'trc_55e10a',
                  description: 'Streaming token generation handled with 0.12s first-byte latency.',
                  actor: { name: 'External Client' },
                  payload: { model: 'easy-4o', promptTokens: 140, completionTokens: 420 },
                },
                {
                  id: 'evt-4',
                  type: 'system',
                  status: 'info',
                  title: 'Automatic DB snapshot created',
                  timestamp: '1 hour ago',
                  duration: '4.2s',
                  traceId: 'trc_12a98f',
                  description: 'Encrypted backup stored in multi-AZ cold storage.',
                },
              ]}
              enableLiveSimulation={true}
            />
          </div>
        );
      case 'metric-hud':
        return (
          <div className="w-full">
            <MetricHUD
              metrics={[
                {
                  id: 'latency',
                  label: 'p99 API Latency',
                  value: '14.2',
                  unit: 'ms',
                  delta: { value: '-18.4%', trend: 'down', isPositiveGood: true },
                  status: 'normal',
                  timeSeries: {
                    '1h': [18, 17, 16.5, 15, 14.8, 14.2],
                    '24h': [26, 24, 21, 19, 18, 16, 14.2],
                    '7d': [34, 31, 28, 24, 20, 16, 14.2],
                    '30d': [45, 38, 32, 28, 22, 18, 14.2],
                  },
                },
                {
                  id: 'throughput',
                  label: 'Global Throughput',
                  value: '84.5k',
                  unit: 'req/s',
                  delta: { value: '+12.1%', trend: 'up', isPositiveGood: true },
                  status: 'normal',
                  timeSeries: {
                    '1h': [62, 68, 72, 75, 81, 84.5],
                    '24h': [40, 52, 65, 74, 80, 84.5],
                    '7d': [30, 45, 60, 70, 78, 84.5],
                    '30d': [20, 35, 50, 65, 75, 84.5],
                  },
                },
                {
                  id: 'errors',
                  label: 'Error Rate',
                  value: '0.002',
                  unit: '%',
                  delta: { value: '-0.04%', trend: 'down', isPositiveGood: true },
                  status: 'normal',
                  timeSeries: {
                    '1h': [0.008, 0.006, 0.005, 0.003, 0.002],
                    '24h': [0.012, 0.009, 0.006, 0.004, 0.002],
                    '7d': [0.02, 0.015, 0.01, 0.005, 0.002],
                    '30d': [0.05, 0.03, 0.018, 0.008, 0.002],
                  },
                },
              ]}
              defaultTimeRange="24h"
            />
          </div>
        );
      case 'code-snippet-deck':
        return (
          <div className="w-full">
            <CodeSnippetDeck
              snippets={[
                {
                  language: 'typescript',
                  label: 'TypeScript',
                  filename: 'client.ts',
                  highlightLines: [4, 5],
                  code: (p) => `import { EasyClient } from "@easyui/sdk";

// Initialize resilient client
const client = new EasyClient({
  apiKey: "${p.apiKey || 'sk_live_9981'}",
  environment: "${p.env || 'production'}",
  streaming: ${p.stream ? 'true' : 'false'},
});

// Stream AI generation with zero layout shift
const completion = await client.completions.create({
  model: "easy-4o",
  prompt: "Synthesize dark UI telemetry dashboard",
});`,
                },
                {
                  language: 'curl',
                  label: 'cURL',
                  filename: 'stream.sh',
                  highlightLines: [2],
                  code: (p) => `curl -X POST https://api.easyui.dev/v1/completions \\
  -H "Authorization: Bearer ${p.apiKey || 'sk_live_9981'}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "easy-4o",
    "environment": "${p.env || 'production'}",
    "stream": ${p.stream ? 'true' : 'false'}
  }'`,
                },
                {
                  language: 'python',
                  label: 'Python',
                  filename: 'app.py',
                  highlightLines: [3, 4],
                  code: (p) => `from easyui import EasyClient

client = EasyClient(
    api_key="${p.apiKey || 'sk_live_9981'}",
    environment="${p.env || 'production'}"
)

stream = client.completions.create(
    model="easy-4o",
    prompt="Synthesize dark UI telemetry dashboard",
    stream=${p.stream ? 'True' : 'False'}
)
for chunk in stream:
    print(chunk.text, end="")`,
                },
                {
                  language: 'go',
                  label: 'Go',
                  filename: 'main.go',
                  code: (p) => `package main

import (
    "context"
    "fmt"
    "github.com/easyui/sdk-go"
)

func main() {
    client := easyui.NewClient("${p.apiKey || 'sk_live_9981'}")
    resp, err := client.Completions.Create(context.Background(), &easyui.CompletionParams{
        Model:  "easy-4o",
        Stream: ${p.stream ? 'true' : 'false'},
    })
    if err != nil {
        panic(err)
    }
    fmt.Println(resp.Text)
}`,
                },
              ]}
              parameters={[
                { id: 'stream', label: 'Stream response', type: 'boolean', defaultValue: true },
                {
                  id: 'env',
                  label: 'Environment',
                  type: 'select',
                  defaultValue: 'production',
                  options: ['production', 'staging', 'development'],
                },
                { id: 'apiKey', label: 'API Key', type: 'text', defaultValue: 'sk_live_prod_9981' },
              ]}
              defaultLanguage="typescript"
            />
          </div>
        );
      case 'magnetic-button':
        return (
          <div className="py-12 flex flex-col items-center justify-center gap-4">
            <MagneticButton variant="primary" size="lg" strength={0.4}>
              <span>Magnetic Button</span>
              <Sparkles className="w-4 h-4 text-[#ECECEC]" />
            </MagneticButton>
            <p className="text-xs text-[#6F6F6F]">Hover cursor around the button to test proximity pull</p>
          </div>
        );
      case 'spotlight-card':
        return (
          <div className="py-8 flex justify-center">
            <SpotlightCard className="max-w-md w-full p-6 bg-surface border border-border">
              <div className="flex items-center gap-2 mb-3">
                <span className="w-2 h-2 rounded-full bg-white" />
                <h4 className="text-sm font-semibold text-text-primary">Spotlight Shader</h4>
              </div>
              <p className="text-xs text-text-secondary leading-relaxed mb-4">
                Pointer-aware radial illumination calculating Euclidean coordinates in real time.
              </p>
              <div className="p-3 rounded-lg bg-surface-raised border border-border text-xs font-mono text-text-secondary">
                Coordinates: Hardware Accelerated
              </div>
            </SpotlightCard>
          </div>
        );
      case 'cursor-follower':
        return (
          <div className="py-8 flex flex-col items-center justify-center gap-4">
            <CursorFollower size={44}>
            </CursorFollower>
            <div className="p-6 rounded-xl bg-surface border border-border text-center max-w-sm">
              <h4 className="text-sm font-semibold text-text-primary mb-1">Cursor Follower Active</h4>
              <p className="text-xs text-text-muted">Move your mouse across the modal to test spring tracking.</p>
            </div>
          </div>
        );
      case 'expandable-search':
        return (
          <div className="py-12 flex flex-col items-center justify-center gap-4">
            <ExpandableSearch placeholder="Search components, tokens..." />
            <p className="text-xs text-text-subtle">Click input or focus to test smooth width expansion</p>
          </div>
        );
      case 'animated-tabs':
        return (
          <div className="py-8 flex flex-col items-center justify-center">
            <AnimatedTabs
              tabs={[
                { id: 'tab1', label: 'Overview', content: <div className="text-xs text-text-secondary p-4 bg-surface-raised rounded-xl border border-border">Overview metrics & telemetry</div> },
                { id: 'tab2', label: 'Integration', content: <div className="text-xs text-text-secondary p-4 bg-surface-raised rounded-xl border border-border">Next.js App Router setup</div> },
                { id: 'tab3', label: 'Security', content: <div className="text-xs text-text-secondary p-4 bg-surface-raised rounded-xl border border-border">Zero external runtime network dependencies</div> },
              ]}
              defaultTab="tab1"
            />
          </div>
        );
      case 'dynamic-island':
        return (
          <div className="py-12 flex flex-col items-center justify-center gap-4 min-h-[340px]">
            <DynamicIsland
              name="Suraj Maurya"
              role="Frontend Developer"
              description="Building thoughtful interfaces with React, Next.js, and Framer Motion."
              statusText="Available for hire"
              metadata={[
                { label: 'Role', value: 'Lead Engineer' },
                { label: 'Location', value: 'Remote / Global' },
              ]}
              socials={{
                github: 'https://github.com/Surajmaurya1',
                x: 'https://x.com',
                linkedin: 'https://linkedin.com',
                instagram: 'https://instagram.com',
                email: 'mailto:suraj@example.com',
              }}
            />
          </div>
        );
      case 'floating-action-dock':
      case 'floating-dock':
        return (
          <div className="py-10 flex flex-col items-center justify-center gap-4">
            <FloatingActionDock
              items={[
                { id: '1', label: 'VS Code', icon: <Code2 /> },
                { id: '2', label: 'Terminal', icon: <Terminal /> },
                { id: '3', label: 'AI Pilot', icon: <Sparkles /> },
                { id: '4', label: 'Security', icon: <ShieldCheck /> },
              ]}
              activeId="1"
            />
            <p className="text-xs text-text-subtle">Hover icons to test continuous magnification curve</p>
          </div>
        );
      case 'reveal-card':
        return (
          <div className="py-8 flex justify-center">
            <RevealCard
              revealContent={
                <div className="text-xs text-text-primary space-y-1">
                  <div>✓ Latency: 0.12ms</div>
                  <div>✓ Region: us-east-1</div>
                </div>
              }
              className="max-w-sm w-full p-6 bg-surface border border-border"
            >
              <h4 className="text-sm font-semibold text-text-primary mb-1">Interactive 3D Tilt</h4>
              <p className="text-xs text-text-secondary">Hover cursor to rotate perspective and reveal telemetry.</p>
            </RevealCard>
          </div>
        );
      case 'smooth-accordion':
        return (
          <div className="py-6 max-w-md mx-auto">
            <SmoothAccordion
              items={[
                { id: '1', title: 'Zero Layout Jank', content: 'Framer motion spring dynamics calculate natural content height interpolation.' },
                { id: '2', title: 'TypeScript Friendly', content: 'Fully typed props with strict accessibility compliance.' },
              ]}
              defaultOpen={['1']}
            />
          </div>
        );
      case 'notification-stack':
        return (
          <div className="py-6 flex justify-center">
            <NotificationStack maxVisible={3} />
          </div>
        );
      case 'morphing-dialog':
        return (
          <div className="py-10 flex flex-col items-center justify-center gap-4">
            <MorphingDialog
              id="detail-morph"
              title="Authentication Settings"
              subtitle="Configure multi-factor tokens and OAuth2 providers."
              trigger={(open) => (
                <button
                  onClick={open}
                  className="px-5 py-2.5 rounded-xl bg-surface-raised border border-border hover:border-border-hover text-xs font-medium text-text-primary transition-all cursor-pointer"
                >
                  Open Morphing Dialog
                </button>
              )}
            >
              <div className="p-4 rounded-xl bg-surface-raised border border-border text-xs text-text-secondary">
                Continuous layoutId expansion without jarring modal popping.
              </div>
            </MorphingDialog>
            <p className="text-xs text-text-subtle">Click trigger to see smooth shared layout transition</p>
          </div>
        );
      case 'command-menu':
        return (
          <div className="py-10 text-center">
            <p className="text-xs text-text-secondary mb-3">Press <kbd className="px-1.5 py-0.5 rounded bg-surface-raised border border-border font-mono text-white">⌘K</kbd> anywhere on the page to open.</p>
          </div>
        );
      case 'glass-navbar':
        return (
          <div className="py-6 w-full space-y-4">
            <div className="p-4 rounded-xl bg-surface border border-border overflow-hidden">
              <p className="text-[11px] font-mono text-text-subtle mb-3 uppercase tracking-wider">
                Interactive Glass Navbar Demo (Responsive & Spring Physics)
              </p>
              <div className="relative py-2">
                <GlassNavbar
                  variant="floating"
                  sticky={false}
                  items={[
                    { label: 'Platform', href: '#platform' },
                    { label: 'Components', href: '#components', badge: 'New' },
                    { label: 'Showcase', href: '#showcase' },
                    { label: 'Documentation', href: '#docs' },
                  ]}
                  cta={
                    <button
                      type="button"
                      onClick={() => alert('CTA clicked!')}
                      className="px-3.5 py-1.5 rounded-lg bg-[#FAFAFA] text-[#050505] text-xs font-medium hover:bg-white transition-colors shadow-xs cursor-pointer"
                    >
                      Deploy Now
                    </button>
                  }
                />
              </div>
            </div>
            <p className="text-xs text-center text-text-subtle">
              Hover items to test spotlight cursor pill. Resize screen or click hamburger on mobile to test spring drawer.
            </p>
          </div>
        );
      case 'button':
        return (
          <div className="py-6 w-full space-y-6 max-w-xl mx-auto">
            <div className="p-5 rounded-xl bg-surface border border-border space-y-4">
              <div className="text-xs font-semibold text-text-primary">Visual Variants</div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Button variant="primary">Primary</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="destructive">Destructive</Button>
                <Button variant="success">Success</Button>
                <Button variant="gradient">Gradient</Button>
              </div>
            </div>

            <div className="p-5 rounded-xl bg-surface border border-border space-y-4">
              <div className="text-xs font-semibold text-text-primary">Sizes & Interactive Loading</div>
              <div className="flex flex-wrap items-center gap-3">
                <Button size="sm" variant="primary">Small (sm)</Button>
                <Button size="md" variant="primary">Medium (md)</Button>
                <Button size="lg" variant="primary">Large (lg)</Button>
                <Button
                  size="md"
                  variant="secondary"
                  isLoading={true}
                  loadingText="Processing..."
                >
                  Loading
                </Button>
                <Button
                  size="icon"
                  variant="outline"
                  aria-label="Sparkles"
                >
                  <Sparkles className="w-4 h-4 text-white" />
                </Button>
              </div>
            </div>
            <p className="text-xs text-center text-text-subtle">
              Click buttons to experience Framer Motion springSnappy tap feedback (0.97 scale).
            </p>
          </div>
        );
      case 'form':
        return (
          <div className="py-4 max-w-md mx-auto w-full">
            <div className="p-6 rounded-2xl bg-surface border border-border space-y-4">
              <div className="text-sm font-semibold text-text-primary">Interactive Form System</div>
              <Form
                onSubmit={(e) => {
                  e.preventDefault();
                  alert('Form submitted successfully!');
                }}
                className="space-y-4"
              >
                <FormItem>
                  <FormLabel required>Project Name</FormLabel>
                  <FormControl>
                    <Input defaultValue="EasyUI Studio" placeholder="Enter project name" />
                  </FormControl>
                  <FormDescription>Visible across your team members.</FormDescription>
                </FormItem>

                <FormItem>
                  <FormLabel>Deployment Region</FormLabel>
                  <FormControl>
                    <Select
                      options={[
                        { value: 'us-east', label: 'US East (N. Virginia)' },
                        { value: 'eu-central', label: 'EU Central (Frankfurt)' },
                        { value: 'ap-southeast', label: 'Asia Pacific (Tokyo)' },
                      ]}
                    />
                  </FormControl>
                </FormItem>

                <div className="pt-1 space-y-3 border-t border-border">
                  <Checkbox label="Enable Edge Caching" defaultChecked />
                  <Switch label="Automatic TLS Certificates" defaultChecked />
                </div>

                <Button type="submit" variant="primary" fullWidth className="mt-2">
                  Save Configuration
                </Button>
              </Form>
            </div>
          </div>
        );
      case 'login':
        return (
          <div className="py-4 flex justify-center w-full">
            <Login
              onSubmit={(data) => {
                alert(`Login Attempt: ${JSON.stringify(data)}`);
              }}
              onForgotPassword={() => alert('Forgot password action')}
              onSignUpClick={() => alert('Switch to sign up')}
              onSocialLogin={(prov) => alert(`SSO provider: ${prov}`)}
            />
          </div>
        );
      case 'sign-up':
        return (
          <div className="py-4 flex justify-center w-full">
            <SignUp
              onSubmit={(data) => {
                alert(`Registration submitted: ${data.name} (${data.email})`);
              }}
              onSignInClick={() => alert('Switch to sign in')}
              onSocialSignUp={(prov) => alert(`Social sign up: ${prov}`)}
            />
          </div>
        );
      case 'faq':
        return (
          <div className="py-4 w-full max-w-2xl mx-auto">
            <FAQ
              allowMultiple={true}
              searchable={true}
              showCategories={true}
              defaultOpen={['faq-1']}
              items={[
                {
                  id: 'faq-1',
                  question: 'How do I add EasyUI components to my existing project?',
                  answer: 'You can install any component directly using the official shadcn CLI: "npx shadcn@latest add Surajmaurya1/easyui/<component-name>". The source code and required dependencies are added directly to your repository.',
                  category: 'Installation',
                  badge: 'CLI',
                },
                {
                  id: 'faq-2',
                  question: 'What makes EasyUI animations feel natural?',
                  answer: 'EasyUI uses physical spring simulations rather than standard CSS bezier ease curves. Transitions are configured with calibrated mass, damping, and stiffness tokens defined in "lib/motion-tokens.ts".',
                  category: 'Animation',
                  badge: 'Physics',
                },
                {
                  id: 'faq-3',
                  question: 'Is EasyUI compatible with React 19 and Tailwind CSS?',
                  answer: 'Yes! EasyUI components are built natively with React 19, TypeScript, and modern Tailwind CSS utility classes.',
                  category: 'Stack',
                },
              ]}
            />
          </div>
        );
      case 'payment-receipt-printer':
        return (
          <div className="py-4 w-full flex justify-center">
            <PaymentReceiptPrinter
              merchant="EasyUI Store"
              merchantSubtext="Official Component Registry"
              orderNumber="#4821"
              items={[
                { name: 'EasyUI Pro License', price: '$200.00', quantity: 1, tag: 'Annual' },
                { name: 'Framer Motion Pack', price: '$20.00', quantity: 1, description: 'Micro-interactions & physics' },
              ]}
              subtotal="$220.00"
              total="$220.00"
              paymentMethod="Apple Pay •••• 4242"
              message="Thank you for your order!"
              autoPrint={true}
              showActions={true}
            />
          </div>
        );
      case 'dot-field':
        return (
          <div className="relative w-full h-[280px] rounded-xl overflow-hidden border border-border bg-surface">
            <DotField dotRadius={1.2} dotSpacing={20} gradientFrom="#818cf8" gradientTo="#c084fc" className="w-full h-80 rounded-2xl" />
            <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-md bg-surface-raised/90 border border-border text-[11px] font-mono text-text-secondary backdrop-blur-sm pointer-events-none">
              Move cursor across canvas to test repulsion & glow
            </div>
          </div>
        );
      case 'particle-delete':
        return (
          <div className="py-2 w-full">
            <ParticleDelete />
          </div>
        );
      case 'pull-to-refresh':
        return (
          <div className="py-6 w-full flex flex-col items-center justify-center">
            <PullToRefresh />
          </div>
        );
      case 'animated-file-upload':
        return (
          <div className="py-4 w-full max-w-lg mx-auto">
            <AnimatedFileUpload
              multiple
              accept="image/*,application/pdf"
              maxSize={15 * 1024 * 1024}
              onFilesSelected={(files) => console.log('Selected:', files)}
              onUploadComplete={(file) => console.log('Uploaded:', file.name)}
            />
          </div>
        );
      case 'payment-status':
        return (
          <div className="py-4 w-full max-w-md mx-auto">
            <PaymentStatus
              amount="$149.00"
              status="success"
              transactionId="tx_9842a8d11c7f"
              paymentMethod="Apple Pay"
              last4="4242"
            />
          </div>
        );
      case 'undo-toast':
        return (
          <div className="py-8 w-full max-w-md mx-auto">
            <UndoToast
              open={true}
              title="Project archived"
              description="5 seconds remaining to restore project"
              duration={8000}
              onUndo={() => console.log('Undone')}
            />
          </div>
        );
      case 'expandable-data-row':
        return (
          <div className="py-4 w-full max-w-2xl mx-auto">
            <ExpandableDataRow allowMultiple={false} defaultExpandedIds={['usr_01']} />
          </div>
        );
      case 'scroll-progress-nav':
        return <ScrollProgressNavShowcase />;
      case 'animated-number':
        return <AnimatedNumberShowcase />;
      case 'spotlight-search':
        return <SpotlightSearchShowcase />;
      case 'morphing-button':
        return (
          <div className="py-12 w-full flex flex-col items-center justify-center gap-4">
            <div className="flex flex-wrap items-center justify-center gap-3">
              <MorphingButton status="idle" idleText="Save Changes" />
              <MorphingButton status="loading" loadingText="Saving..." />
              <MorphingButton status="success" successText="Saved ✓" />
              <MorphingButton status="error" errorText="Failed" variant="danger" />
            </div>
            <p className="text-xs text-text-subtle">Maintains physical shape & size across asynchronous state morphs</p>
          </div>
        );
      case 'drag-to-confirm':
        return <DragToConfirmShowcase />;
      case 'peek-card':
        return (
          <div className="py-12 w-full flex flex-col items-center justify-center gap-4">
            <PeekCard
              data={{
                title: 'Payment #3948',
                subtitle: 'Stripe Direct Charge',
                amount: '$249.00',
                status: 'Succeeded',
                customer: {
                  name: 'Alexander Wright',
                  email: 'alex.w@acme-corp.com',
                },
                timestamp: 'Oct 24, 2026 at 2:15 PM',
                metadata: [
                  { label: 'Method', value: 'Mastercard •••• 4242' },
                  { label: 'Fee', value: '$7.52 (3%)' },
                  { label: 'Risk Score', value: 'Normal (08)' },
                ],
              }}
            >
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-raised hover:bg-surface border border-border hover:border-border-hover text-xs font-mono text-text-primary cursor-pointer transition-colors">
                Hover over: Payment #3948
              </span>
            </PeekCard>
            <p className="text-xs text-text-subtle">Contextual preview card emerging smoothly from trigger element</p>
          </div>
        );
      case 'selection-basket':
        return <SelectionBasketShowcase />;
      case 'focus-mode':
        return (
          <div className="py-4 w-full max-w-2xl mx-auto">
            <FocusMode />
          </div>
        );
      case 'text-scramble-decoder':
        return (
          <div className="py-12 flex flex-col items-center gap-4">
            <TextScrambleDecoder text="EASYUI.REGISTRY.SYNCED" trigger="manual" duration={1000} />
            <p className="text-xs text-text-subtle">Replay the controlled decode sequence.</p>
          </div>
        );
      case 'orbital-loading-ring':
        return (
          <div className="py-12 flex flex-col items-center gap-4">
            <OrbitalLoadingRing size={96} variant="dense" label="Syncing registry" />
            <p className="text-xs text-text-subtle">Layered orbital loading with reduced-motion fallback.</p>
          </div>
        );
      case 'gravity-particle-burst':
        return (
          <div className="py-12 flex flex-col items-center gap-4">
            <GravityParticleBurst>Commit release</GravityParticleBurst>
            <p className="text-xs text-text-subtle">Click or tap to emit gravity-driven particles.</p>
          </div>
        );
      case 'rocket-party-popper':
      case 'achievement-reveal':
        return (
          <div className="py-8 flex justify-center">
            <RocketPartyPopper
              title="Mission Accomplished"
              description="All registry, lint, and type checks passed."
              metric="58 Components Live"
            />
          </div>
        );
      case 'mac-os-folder-cards':
      case 'macos-folder-cards':
      case 'velocity-aware-scroll-cards':
        return (
          <div className="py-8 w-full max-w-3xl mx-auto flex flex-col items-center justify-center">
            <MacOSFolderCards />
          </div>
        );
      case 'branching-submenu':
        return (
          <div className="py-8 flex justify-center">
            <BranchingSubmenu />
          </div>
        );
      case 'liquid-ripple-button':
        return (
          <div className="py-12 flex flex-wrap items-center justify-center gap-3">
            <LiquidRippleButton variant="secondary">Generate preview</LiquidRippleButton>
            <LiquidRippleButton variant="primary">Run sync</LiquidRippleButton>
          </div>
        );
      case 'pill-navigation':
        return (
          <div className="py-12 flex justify-center">
            <PillNavigation />
          </div>
        );
      case 'neon-edge-button':
        return (
          <div className="py-12 flex justify-center">
            <NeonEdgeButton>Deploy preview</NeonEdgeButton>
          </div>
        );
      case 'intro-loader':
        return (
          <div className="py-8 w-full max-w-xl mx-auto flex items-center justify-center">
            <IntroLoader fullScreen={false} />
          </div>
        );
      case 'thinking-orb':
        return (
          <div className="py-8 w-full max-w-md mx-auto flex flex-col items-center justify-center gap-6">
            <ThinkingOrb size={84} speed={1} dark={true} state="working" />
            <span className="text-[11px] font-mono text-text-secondary bg-surface-raised px-3 py-1 rounded-lg border border-[#222222]">
              state: working • 84px • canvas 60fps
            </span>
          </div>
        );
      case 'stacked-cards':
      case 'stacked-card':
      case 'stack-cards':
      case 'stack-card':
        return (
          <div className="w-full max-w-4xl mx-auto">
            <StackedCards />
          </div>
        );
      case 'story-card':
      case 'story-cards':
        return (
          <div className="w-full max-w-4xl mx-auto">
            <StoryCards />
          </div>
        );
      case 'avatar-stack':
      case 'avatar-stacks':
      case 'avatarstack':
        return <AvatarStackShowcase />;
      case 'glyph-matrix':
      case 'glyph-matrices':
      case 'glyphmatrix':
        return <GlyphMatrixShowcase />;
      case 'morphing-icon':
      case 'morphing-icons':
      case 'morphingicon':
        return <MorphingIconShowcase />;
      case 'speed-warp':
      case 'speed-warps':
      case 'speedwarp':
        return <SpeedWarpShowcase />;
      case 'split-button':
      case 'split-buttons':
      case 'splitbutton':
        return <SplitButtonShowcase />;
      case 'dot-shader':
      case 'dotshader':
      case 'dot-matrix-shader':
        return <DotShaderLiveShowcase />;
      case 'glitch-text':
      case 'glitchtext':
      case 'glitch-typography':
        return <GlitchTextLiveShowcase />;
      case 'meteors':
      case 'meteor-shower':
      case 'meteor-card':
        return <MeteorsLiveShowcase />;
      case 'rainbow-button':
      case 'rainbowbutton':
      case 'chromatic-button':
        return <RainbowButtonLiveShowcase />;
      case 'scrollvelocitytext':
      case 'scroll-velocity-text':
      case 'velocity-text':
        return <ScrollVelocityTextLiveShowcase />;
      case 'shooting-stars':
      case 'shootingstars':
      case 'celestial-stars':
        return <ShootingStarsLiveShowcase />;
      case 'sparkles-core':
      case 'sparklescore':
      case 'sparkles':
        return <SparklesCoreLiveShowcase />;
      case 'sticky-pages':
      case 'stickypages':
      case 'sticky-stacking-pages':
        return <StickyPagesLiveShowcase />;
      case 'photo-box':
      case 'photobox':
        return (
          <div className="py-4 w-full max-w-xl mx-auto flex flex-col items-center justify-center">
            <PhotoBox />
          </div>
        );
      case 'package-box':
      case 'packagebox':
        return (
          <div className="py-4 w-full max-w-xl mx-auto flex flex-col items-center justify-center">
            <PackageBox maxWidth={440} />
          </div>
        );
      default:
        return (
          <div className="py-12 text-center text-xs text-[#808080]">
            <p className="font-mono text-text-secondary mb-1">{component.name}</p>
            <p>{component.tagline || 'Interactive preview ready for customization.'}</p>
          </div>
        );
    }
  };

  return (
    <div
      ref={modalRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={component.name}
    >
      {/* Modal is a dark "island" — components inside stay dark, so we scope `dark` to the surface. */}
      {/* Backdrop with quiet blur so dotted background remains visible */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-xs"
      />

      {/* Main Dialog Modal Surface — kept dark so demos look correct on light pages too. */}
      <div className="dark contents">
        <motion.div
          initial={{ opacity: 0, scale: 0.98, y: 6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98, y: 6 }}
          transition={motionTransitions.springSnappy}
          className="relative w-full max-w-5xl h-[680px] sm:h-[740px] max-h-[90vh] rounded-2xl border border-border bg-surface shadow-[0_25px_70px_rgba(0,0,0,0.6)] flex flex-col z-10 overflow-hidden my-auto"
        >
          {/* Minimalist Header */}
          <div className="px-5 sm:px-6 py-4 border-b border-border flex items-start justify-between gap-4 bg-background shrink-0">
            <div className="min-w-0">
              {/* Breadcrumb */}
              <div className="flex items-center gap-1.5 mb-1 text-[11px] font-mono text-text-subtle">
                <span>easyui</span>
                <span>/</span>
                <span className="text-text-secondary font-medium truncate">{component.id}</span>
              </div>

              {/* Component Title */}
              <h2 className="text-lg sm:text-xl font-semibold text-text-primary tracking-tight truncate">
                {component.name}
              </h2>
            </div>

            {/* Quick Header Actions (Copy Link & Close) */}
            <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
              <button
                type="button"
                onClick={() => {
                  const compUrl = `${window.location.origin}/components/${component.id}`;
                  handleCopy(compUrl, 'compUrl');
                }}
                className="p-2 rounded-lg text-text-subtle hover:text-text-primary hover:bg-surface-raised border border-transparent hover:border-border transition-colors cursor-pointer focus-ring"
                title="Copy component link"
                aria-label="Copy component link"
              >
                {copiedCode === 'compUrl' ? (
                  <Check className="w-4 h-4 text-white" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>

              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-lg text-text-subtle hover:text-text-primary hover:bg-surface-raised border border-transparent hover:border-border transition-colors cursor-pointer focus-ring"
                title="Close preview (Esc)"
                aria-label="Close dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Minimal Tab Bar */}
          <div className="px-4 sm:px-6 bg-background border-b border-border flex items-center gap-1 overflow-x-auto scrollbar-none shrink-0">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'relative px-3 sm:px-3.5 py-2.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap',
                    isActive ? 'text-text-primary' : 'text-text-subtle hover:text-text-secondary'
                  )}
                >
                  <span>{tab.label}</span>
                  {isActive && (
                    <motion.div
                      layoutId={`modal-active-tab-line-${component.id}`}
                      className="absolute bottom-0 inset-x-0 h-[2px] bg-white rounded-full"
                      transition={motionTransitions.springSnappy}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Tab Body Viewport */}
          <div className="p-5 sm:p-6 overflow-y-auto flex-1 text-xs space-y-6 bg-surface">
            {/* TAB 1: PREVIEW */}
            {activeTab === 'preview' && (
              <div className="space-y-5">
                {/* Preview Stage */}
                <div className="relative rounded-xl border border-border bg-background min-h-[300px] sm:min-h-[360px] flex items-center justify-center p-2.5 sm:p-8 overflow-hidden">
                  {/* Fullscreen Button */}
                  <button
                    type="button"
                    onClick={() => setIsFullscreenPreview(true)}
                    className="absolute top-3 right-3 p-1.5 rounded-md text-text-subtle hover:text-white bg-surface-raised/80 hover:bg-[#171717] border border-border transition-colors cursor-pointer focus-ring"
                    title="Fullscreen preview"
                    aria-label="Fullscreen preview"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>

                  <div className="w-full flex items-center justify-center">
                    {renderInteractiveDemo()}
                  </div>
                </div>

                {/* Minimal Key Features List */}
                {component.features && component.features.length > 0 && (
                  <div className="pt-1">
                    <h3 className="text-xs font-semibold text-text-subtle uppercase tracking-wider mb-2.5">
                      Features
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-text-secondary">
                      {component.features.map((feat, i) => (
                        <div key={i} className="flex items-start gap-2 py-0.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#6B6B6B] mt-1.5 shrink-0" />
                          <span className="leading-relaxed text-text-primary">{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: USAGE */}
            {activeTab === 'usage' && (
              <div className="space-y-5">
                {/* Import Section */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-text-secondary font-medium">Import component</span>
                    <button
                      type="button"
                      onClick={() => {
                        const importStmt = `import { ${component.name.replace(/[\s-]+/g, '')} } from "@/components/ui/${component.id}";`;
                        handleCopy(importStmt, 'import');
                      }}
                      className="flex items-center gap-1.5 text-[11px] text-text-subtle hover:text-text-primary transition-colors cursor-pointer"
                    >
                      {copiedCode === 'import' ? (
                        <Check className="w-3.5 h-3.5 text-white" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedCode === 'import' ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <pre className="p-3.5 rounded-xl border border-border bg-[#1A1A1A] font-mono text-xs text-text-primary overflow-x-auto">
                    <code>{`import { ${component.name.replace(/[\s-]+/g, '')} } from "@/components/ui/${component.id}";`}</code>
                  </pre>
                </div>

                {/* Example Section */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-text-secondary font-medium">Example</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(component.usageCode, 'usage')}
                      className="flex items-center gap-1.5 text-[11px] text-text-subtle hover:text-text-primary transition-colors cursor-pointer"
                    >
                      {copiedCode === 'usage' ? (
                        <Check className="w-3.5 h-3.5 text-white" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedCode === 'usage' ? 'Copied' : 'Copy Example'}</span>
                    </button>
                  </div>
                  <pre className="p-4 rounded-xl border border-border bg-[#1A1A1A] font-mono text-xs text-text-secondary overflow-x-auto max-h-[380px] leading-relaxed scrollbar-thin">
                    <code>{component.usageCode}</code>
                  </pre>
                </div>
              </div>
            )}

            {/* TAB 3: INSTALLATION */}
            {activeTab === 'install' && (
              <div className="space-y-5">
                {/* CLI / Manual Toggle */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 p-0.5 rounded-lg bg-surface-raised border border-border">
                    <button
                      type="button"
                      onClick={() => setInstallMode('cli')}
                      className={cn(
                        'px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer',
                        installMode === 'cli'
                          ? 'bg-surface-hover text-white shadow-xs'
                          : 'text-text-subtle hover:text-white'
                      )}
                    >
                      CLI
                    </button>
                    <button
                      type="button"
                      onClick={() => setInstallMode('manual')}
                      className={cn(
                        'px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer',
                        installMode === 'manual'
                          ? 'bg-surface-hover text-white shadow-xs'
                          : 'text-text-subtle hover:text-white'
                      )}
                    >
                      Manual
                    </button>
                  </div>

                  {installMode === 'manual' && component.dependencies && component.dependencies.length > 0 && (
                    <div className="flex items-center gap-1 text-[11px] font-mono">
                      {(['pnpm', 'npm', 'yarn', 'bun'] as PkgManager[]).map((pm) => (
                        <button
                          key={pm}
                          type="button"
                          onClick={() => setPkgManager(pm)}
                          className={cn(
                            'px-2 py-0.5 rounded transition-colors cursor-pointer',
                            pkgManager === pm
                              ? 'bg-surface-hover text-white'
                              : 'text-text-subtle hover:text-text-secondary'
                          )}
                        >
                          {pm}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* CLI Mode View */}
                {installMode === 'cli' && (
                  <div className="space-y-4">
                    <p className="text-xs text-text-secondary">
                      Add the component directly to your project using the shadcn CLI:
                    </p>
                    <div className="rounded-xl border border-border bg-[#1A1A1A] p-3.5 sm:p-4 flex items-center justify-between gap-3 font-mono text-xs text-text-primary">
                      <span className="truncate">{component.cliCommand}</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(component.cliCommand, 'cli')}
                        className="p-1.5 rounded-md text-text-subtle hover:text-white bg-surface-raised hover:bg-[#171717] border border-border transition-colors cursor-pointer shrink-0"
                        title="Copy CLI command"
                        aria-label="Copy CLI command"
                      >
                        {copiedCode === 'cli' ? (
                          <Check className="w-3.5 h-3.5 text-white" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>

                    {/* Required Dependencies */}
                    <div className="pt-2">
                      <h4 className="text-xs font-semibold text-text-subtle uppercase tracking-wider mb-2">
                        Dependencies
                      </h4>
                      {component.dependencies && component.dependencies.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {component.dependencies.map((dep) => (
                            <code
                              key={dep}
                              className="px-2.5 py-1 rounded-md bg-surface-raised border border-border font-mono text-[11px] text-text-primary"
                            >
                              {dep}
                            </code>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-text-subtle">
                          No external npm dependencies required (standard Tailwind CSS only).
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Manual Mode View */}
                {installMode === 'manual' && (
                  <div className="space-y-4">
                    {/* Step 1: Dependencies */}
                    {component.dependencies && component.dependencies.length > 0 && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-text-secondary font-medium">1. Install dependencies</span>
                          <button
                            type="button"
                            onClick={() => handleCopy(getInstallDepCommand(), 'deps')}
                            className="flex items-center gap-1.5 text-[11px] text-text-subtle hover:text-text-primary transition-colors cursor-pointer"
                          >
                            {copiedCode === 'deps' ? (
                              <Check className="w-3.5 h-3.5 text-white" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                            <span>{copiedCode === 'deps' ? 'Copied' : 'Copy'}</span>
                          </button>
                        </div>
                        <pre className="p-3.5 rounded-xl border border-border bg-[#1A1A1A] font-mono text-xs text-text-primary overflow-x-auto">
                          <code>{getInstallDepCommand()}</code>
                        </pre>
                      </div>
                    )}

                    {/* Step 2: Component Code */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-text-secondary font-medium">
                          {component.dependencies && component.dependencies.length > 0 ? '2. ' : '1. '}
                          Copy component code to <code className="font-mono text-text-primary">components/ui/{component.id}.tsx</code>
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(effectiveSourceCode, 'source-manual')}
                          className="flex items-center gap-1.5 text-[11px] text-text-subtle hover:text-text-primary transition-colors cursor-pointer"
                        >
                          {copiedCode === 'source-manual' ? (
                            <Check className="w-3.5 h-3.5 text-white" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>{copiedCode === 'source-manual' ? 'Copied' : 'Copy Source'}</span>
                        </button>
                      </div>
                      <pre className="p-4 rounded-xl border border-border bg-[#1A1A1A] font-mono text-xs text-text-secondary overflow-x-auto max-h-[260px] leading-relaxed scrollbar-thin">
                        <code>{effectiveSourceCode}</code>
                      </pre>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: SOURCE */}
            {activeTab === 'source' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-text-secondary text-[11px]">
                    components/ui/{component.id}.tsx
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(effectiveSourceCode, 'source')}
                    className="flex items-center gap-1.5 text-[11px] text-text-subtle hover:text-text-primary transition-colors cursor-pointer"
                  >
                    {copiedCode === 'source' ? (
                      <Check className="w-3.5 h-3.5 text-white" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedCode === 'source' ? 'Copied' : 'Copy Source'}</span>
                  </button>
                </div>
                <pre className="p-4 rounded-xl border border-border bg-[#1A1A1A] font-mono text-xs text-text-secondary overflow-x-auto max-h-[420px] leading-relaxed scrollbar-thin">
                  <code>{effectiveSourceCode}</code>
                </pre>
              </div>
            )}

            {/* TAB 5: PROPS API */}
            {activeTab === 'api' && (
              <div className="space-y-3">
                <div className="rounded-xl border border-border overflow-hidden bg-surface">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-background text-text-secondary border-b border-border">
                        <tr>
                          <th className="py-2.5 px-3.5 font-mono font-medium">Prop</th>
                          <th className="py-2.5 px-3.5 font-mono font-medium">Type</th>
                          <th className="py-2.5 px-3.5 font-mono font-medium">Default</th>
                          <th className="py-2.5 px-3.5 font-medium">Description</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#1F1F1F]">
                        {component.props.map((p, i) => (
                          <tr key={i} className="hover:bg-surface-raised transition-colors">
                            <td className="py-2.5 px-3.5 font-mono text-white font-medium">{p.name}</td>
                            <td className="py-2.5 px-3.5 font-mono text-text-secondary">{p.type}</td>
                            <td className="py-2.5 px-3.5 font-mono text-text-subtle">{p.default || '—'}</td>
                            <td className="py-2.5 px-3.5 text-text-secondary leading-relaxed">{p.description}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 6: ACCESSIBILITY */}
            {activeTab === 'a11y' && (
              <div className="space-y-3">
                <div className="rounded-xl border border-border bg-surface divide-y divide-[#1F1F1F]">
                  {component.accessibility.map((item, i) => (
                    <div key={i} className="p-3.5 text-xs text-text-secondary flex items-start gap-3">
                      <ShieldCheck className="w-4 h-4 text-white mt-0.5 shrink-0" />
                      <span className="leading-relaxed">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Minimal Footer */}
          <div className="px-5 sm:px-6 py-3 bg-background border-t border-border flex items-center justify-between text-xs text-text-subtle shrink-0">
            <span className="hidden sm:inline">EasyUI Component Documentation</span>
            <span className="sm:hidden font-mono text-[11px]">easyui/{component.id}</span>
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1 rounded-md bg-surface-raised hover:bg-[#171717] text-text-primary text-xs font-medium transition-colors cursor-pointer border border-border"
            >
              Done
            </button>
          </div>
        </motion.div>
      </div>

      {/* Fullscreen Component Playground Overlay — dark island, components stay dark. */}
      <AnimatePresence>
        {isFullscreenPreview && (
          <div className="dark contents">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 z-[100] bg-background bg-dot-subtle flex flex-col overflow-y-auto"
            >
              {/* Minimal Fullscreen Header Bar */}
              <div className="sticky top-0 inset-x-0 z-[110] bg-background/90 border-b border-border backdrop-blur-md px-4 sm:px-8 py-2.5 flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-white shrink-0" />
                  <span className="text-xs sm:text-sm font-medium text-white truncate max-w-[160px] sm:max-w-none">
                    {component.name}
                  </span>
                  <span className="text-[10px] font-mono text-text-subtle hidden sm:inline">Live Stage</span>
                </div>

                <button
                  type="button"
                  onClick={() => setIsFullscreenPreview(false)}
                  className="flex items-center gap-1.5 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg bg-surface hover:bg-surface-raised border border-border hover:border-border-hover text-xs font-mono text-text-secondary hover:text-white transition-colors shrink-0 cursor-pointer"
                  title="Exit Fullscreen Preview (Esc)"
                >
                  <X className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline text-xs font-sans">Exit</span>
                  <kbd className="hidden sm:inline-flex text-[9px] font-mono px-1 py-0.2 rounded bg-surface-raised border border-border text-text-subtle">ESC</kbd>
                </button>
              </div>

              {/* Centered Fullscreen Demo */}
              <div className="w-full max-w-4xl mx-auto px-4 py-8 sm:py-16 my-auto flex items-center justify-center">
                {renderInteractiveDemo()}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ComponentDetailModal;
