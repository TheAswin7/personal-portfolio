import React, { useRef, useState, useEffect, useCallback, type FC } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useMotionValue,
  useReducedMotion,
  useMotionValueEvent,
  AnimatePresence
} from 'motion/react';
import { Github, Globe, ArrowUpRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { cn } from '../lib/utils';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { FireSplashReveal } from './ui/curtain-reveal';
import {
  PythonLogo,
  OpenCVLogo,
  PyTorchLogo,
  ReactLogo,
  DjangoLogo,
  NextjsLogo,
  TypeScriptLogo,
  SupabaseLogo,
  TailwindLogo,
  FlutterLogo,
  DartLogo,
  ProviderLogo,
  QrCodeLogo,
  CryptographyLogo,
} from './ui/tech-logos';

interface Project {
  id: string;
  index: string;
  title: string;
  category: string;
  description: string;
  tools: { name: string; Icon: FC }[];
  github?: string;
  liveUrl?: string;
  status?: string;
  image: string;
}

const PROJECTS: Project[] = [
  {
    id: 'fabsence',
    index: '01',
    title: 'Fabsence – AI Face Recognition SaaS',
    category: 'Full-Stack SaaS & Computer Vision',
    description: 'Multi-tenant SaaS attendance platform (React 18, Django REST Framework, MySQL) with server-side tenant isolation across 18+ tables, on-device face recognition (face-api.js), and GitHub Actions CI.',
    tools: [
      { name: 'Django', Icon: DjangoLogo },
      { name: 'React', Icon: ReactLogo },
      { name: 'Python', Icon: PythonLogo },
    ],
    liveUrl: 'https://fabsence.vercel.app/',
    image: '/fabsence_project.jpg',
  },
  {
    id: 'bone-fracture-detection',
    index: '02',
    title: 'Bone Fracture Detection & Localization',
    category: 'Medical AI & Object Detection',
    description: 'Deep learning object detection study for automated fracture detection and localization in extremity X-ray images, balancing precision, recall, and mAP with lightweight model size and fast inference.',
    tools: [
      { name: 'PyTorch', Icon: PyTorchLogo },
      { name: 'OpenCV', Icon: OpenCVLogo },
      { name: 'Python', Icon: PythonLogo },
    ],
    status: 'Currently Working',
    image: '/bone_fracture_detection.jpg',
  },
  {
    id: 'lablio',
    index: '03',
    title: 'Lablio – Collaborative Lab Record Management',
    category: 'Full-Stack Collaborative Workspace',
    description: 'A web-based platform designed to organize and manage laboratory records digitally, providing a structured workspace for creating, editing, and maintaining lab documentation.',
    tools: [
      { name: 'Next.js', Icon: NextjsLogo },
      { name: 'React', Icon: ReactLogo },
      { name: 'TypeScript', Icon: TypeScriptLogo },
      { name: 'Supabase', Icon: SupabaseLogo },
      { name: 'Tailwind CSS', Icon: TailwindLogo },
    ],
    liveUrl: 'https://lablio.vercel.app/',
    image: '/lablio_project.jpg',
  },
  {
    id: 'twinpe',
    index: '04',
    title: 'TwinPe – Offline QR Payment App',
    category: 'Mobile App · Offline-First Fintech',
    description: 'An offline-first digital payment application built with Flutter, designed to enable QR-based payments and wallet management in areas with limited internet connectivity.',
    tools: [
      { name: 'Flutter', Icon: FlutterLogo },
      { name: 'Dart', Icon: DartLogo },
      { name: 'Provider', Icon: ProviderLogo },
      { name: 'QR Payments', Icon: QrCodeLogo },
      { name: 'Biometric Security', Icon: CryptographyLogo },
    ],
    github: 'https://github.com/TheAswin7/offline-qr-payment-app',
    image: '/twinpe_project.jpg',
  },
];

export default function ProjectsSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [inProjectsView, setInProjectsView] = useState(false);
  const isMobile = useMediaQuery('(max-width: 768px)');
  const shouldReduceMotion = useReducedMotion();

  // Scroll Progress across the pinned section: starts when section pins at top: 0
  const { scrollYProgress: rawProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  // Mirror the scroll progress into a plain motion value. Transforms derived straight from
  // useScroll get handed to a native (hardware) scroll timeline, which mis-measures this pinned
  // sticky section and leaves the content stuck at ~25% opacity. A plain value keeps them in JS.
  const scrollYProgress = useMotionValue(rawProgress.get());
  useMotionValueEvent(rawProgress, 'change', (v) => scrollYProgress.set(v));

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 80,
    damping: 30,
    restDelta: 0.001,
  });

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + PROJECTS.length) % PROJECTS.length);
  }, []);

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % PROJECTS.length);
  }, []);

  // Track active visibility & sync scroll scrub with carousel cards
  useMotionValueEvent(scrollYProgress, 'change', (progress) => {
    setInProjectsView(progress >= 0.22 && progress <= 0.96);

    // Scrub carousel cards smoothly as user scrolls through the active projects zone (after splash reveal)
    if (progress >= 0.22 && progress <= 0.90) {
      const scrollRatio = (progress - 0.22) / (0.90 - 0.22);
      const targetIndex = Math.min(
        PROJECTS.length - 1,
        Math.max(0, Math.floor(scrollRatio * PROJECTS.length))
      );
      setActiveIndex(targetIndex);
    }
  });

  // Keyboard controls when user focuses the carousel
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handlePrev, handleNext]);

  // Gentle auto-rotation (pauses on hover or when out of active scroll zone)
  useEffect(() => {
    if (isPaused || shouldReduceMotion || !inProjectsView) return;
    const interval = setInterval(() => {
      handleNext();
    }, 5500);
    return () => clearInterval(interval);
  }, [isPaused, shouldReduceMotion, inProjectsView, handleNext]);

  // Unified pointer (mouse cursor + touch) swipe state
  const dragStartX = useRef<number | null>(null);
  const didDragRef = useRef(false);
  const [isDragging, setIsDragging] = useState(false);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    dragStartX.current = e.clientX;
    didDragRef.current = false;
    setIsDragging(true);
  };

  useEffect(() => {
    if (!isDragging) return;

    const onPointerMove = (e: PointerEvent) => {
      if (dragStartX.current !== null && Math.abs(e.clientX - dragStartX.current) > 8) {
        didDragRef.current = true;
      }
    };

    const finishDrag = (e: PointerEvent) => {
      if (dragStartX.current !== null) {
        const diff = e.clientX - dragStartX.current;
        if (diff > 45) {
          didDragRef.current = true;
          handlePrev();
        } else if (diff < -45) {
          didDragRef.current = true;
          handleNext();
        }
      }
      dragStartX.current = null;
      setIsDragging(false);
      // Reset after the synchronous click event on the same interaction resolves
      setTimeout(() => {
        didDragRef.current = false;
      }, 0);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', finishDrag);
      window.removeEventListener('pointercancel', finishDrag);
    };
  }, [isDragging, handlePrev, handleNext]);

  const getCardStyle = (index: number) => {
    const total = PROJECTS.length;
    let diff = (index - activeIndex + total) % total;
    if (total === 2) {
      diff = index - activeIndex;
    } else if (diff > total / 2) {
      diff -= total;
    }

    const isActive = diff === 0;
    const isAdjacent = Math.abs(diff) === 1;

    if (Math.abs(diff) > 2) {
      return {
        zIndex: 0,
        opacity: 0,
        filter: 'blur(4px) grayscale(100%) brightness(0.4)',
        pointerEvents: 'none' as const,
        transform: `translateX(${diff > 0 ? 150 : -150}%) translateZ(-350px) scale(0.6)`,
      };
    }

    const xOffset = diff * (isMobile ? 72 : 56); // percentage
    const zOffset = -Math.abs(diff) * (isMobile ? 100 : 140); // depth
    const rotateY = -diff * (isMobile ? 18 : 24); // degrees
    const scale = isActive ? 1 : isAdjacent ? (isMobile ? 0.85 : 0.82) : 0.65;
    const opacity = isActive ? 1 : isAdjacent ? 0.78 : 0.45;
    const filter = isActive
      ? 'blur(0px) grayscale(0%) brightness(1)'
      : isAdjacent
        ? 'blur(2.5px) grayscale(85%) brightness(0.65)'
        : 'blur(4px) grayscale(100%) brightness(0.45)';

    return {
      zIndex: 20 - Math.abs(diff) * 5,
      opacity,
      filter,
      pointerEvents: 'auto' as const,
      cursor: isDragging ? 'grabbing' : isActive ? 'grab' : 'pointer',
      transform: `translateX(${xOffset}%) translateZ(${zOffset}px) rotateY(${rotateY}deg) scale(${scale})`,
    };
  };

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="panel relative min-h-[360vh] md:min-h-[400vh] bg-black z-30"
    >
      {/* Sticky viewport: holds the reveal and carousel with zero dead gap */}
      <div className="sticky top-0 h-dvh w-full flex flex-col justify-between items-center overflow-hidden py-6 sm:py-8 md:py-10">

        {/* Fire Splash Transition Reveal:
            Flame descends from top edge -> hits center -> SPLASHES into radiant burst & shockwaves ->
            displays bold glowing "PROJECTS" -> curtain doors slide open -> projects carousel unveiled! */}
        <FireSplashReveal progress={scrollYProgress} />

        {/* Background Ambient Text: drifting behind carousel */}
        <motion.div
          style={{
            opacity: useTransform(smoothProgress, [0.08, 0.14, 0.88, 0.97], [0, 0.1, 0.1, 0]),
            scale: useTransform(smoothProgress, [0.16, 0.4], [0.88, 1.12]),
            y: useTransform(smoothProgress, [0.15, 1], [60, -60]),
          }}
          className="absolute inset-0 flex items-center justify-center z-0 pointer-events-none select-none overflow-hidden"
        >
          <h2 className="text-[12rem] sm:text-[18rem] md:text-[24rem] font-display uppercase tracking-tighter leading-none text-orange-500/15 whitespace-nowrap">
            PROJECTS
          </h2>
        </motion.div>

        {/* Background Glow Accents */}
        <div className="absolute inset-0 pointer-events-none z-0">
          <div className="absolute top-0 inset-x-0 h-1/2 bg-gradient-to-b from-orange-500/10 to-transparent blur-[140px]" />
          <div className="absolute bottom-0 inset-x-0 h-1/2 bg-gradient-to-t from-blue-500/5 to-transparent blur-[140px]" />
        </div>

        {/* 1. Header Block (Top of screen) */}
        <motion.div
          style={{
            opacity: useTransform(scrollYProgress, [0.04, 0.09], [0, 1]),
            y: useTransform(scrollYProgress, [0.04, 0.09], [25, 0]),
          }}
          className="relative z-10 text-center px-4 max-w-4xl mx-auto flex-shrink-0"
        >
          <div className="flex items-center justify-center gap-3 mb-1.5 sm:mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-orange-500 shadow-[0_0_8px_#f97316]" />
            <span className="font-mono text-[10px] sm:text-xs font-bold uppercase tracking-[0.4em] text-orange-400">
              FEATURED ENGINEERING
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-orange-500 shadow-[0_0_8px_#f97316]" />
          </div>

          <h2 className="font-display text-3xl sm:text-5xl md:text-6xl uppercase leading-none tracking-tight text-white mb-2">
            THINGS <span className="text-orange-500" style={{ textShadow: '0 0 20px rgba(249,115,22,0.45)' }}>I'VE BUILT</span>
          </h2>

          <p className="text-xs sm:text-sm font-sans font-normal tracking-wide text-gray-300 max-w-xl mx-auto line-clamp-2 sm:line-clamp-none">
            A curated selection of full-stack SaaS architectures, AI/CV systems, and engineering solutions.
          </p>
        </motion.div>

        {/* 2. 3D Rotating Carousel (Center of screen) */}
        <motion.div
          style={{
            opacity: useTransform(scrollYProgress, [0.04, 0.09], [0, 1]),
            scale: useTransform(scrollYProgress, [0.04, 0.09], [0.93, 1]),
            perspective: isMobile ? '1000px' : '1500px',
          }}
          className="relative z-10 w-full max-w-7xl mx-auto px-4 flex-1 flex items-center justify-center cursor-grab active:cursor-grabbing touch-pan-y select-none"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onPointerDown={handlePointerDown}
        >
          <div
            className="relative w-full h-[400px] sm:h-[440px] md:h-[470px] lg:h-[500px] flex items-center justify-center"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {PROJECTS.map((project, index) => {
              const cardStyle = getCardStyle(index);
              const isActive = index === activeIndex;

              return (
                <div
                  key={project.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (didDragRef.current) return;
                    if (!isActive) {
                      setActiveIndex(index);
                    }
                  }}
                  style={{
                    position: 'absolute',
                    transition: 'all 0.65s cubic-bezier(0.16, 1, 0.3, 1)',
                    ...cardStyle,
                  }}
                  className="origin-center select-none w-[88vw] sm:w-[480px] md:w-[540px] lg:w-[600px] xl:w-[640px] max-w-[92vw]"
                >
                  <div
                    className={cn(
                      'relative overflow-hidden rounded-2xl border flex flex-col',
                      'bg-[#0e0e12] shadow-[0_25px_60px_rgba(0,0,0,0.8)]',
                      isActive
                        ? 'border-orange-500/50 shadow-[0_0_35px_rgba(249,115,22,0.25)] ring-1 ring-orange-500/30'
                        : 'border-white/10'
                    )}
                  >
                    {/* Monochrome black-and-white fade overlay on background cards */}
                    {!isActive && (
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 z-20 pointer-events-none bg-gradient-to-b from-white/[0.08] via-black/35 to-black/75 transition-opacity duration-500"
                      />
                    )}

                    {/* Top Image Preview Banner */}
                    <div className="relative h-40 sm:h-48 md:h-52 lg:h-56 w-full overflow-hidden">
                      <img
                        src={project.image}
                        alt={project.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover brightness-100 group-hover:scale-105 transition-transform duration-700"
                        draggable={false}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0e0e12] via-transparent to-transparent" />

                      {/* Project Index Pill */}
                      <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                        <span className="font-mono text-[9px] sm:text-[10px] lg:text-[11px] uppercase tracking-[0.25em] px-2.5 py-1 rounded-full bg-black/85 border border-white/15 text-white font-bold backdrop-blur-md">
                          {project.index} / {String(PROJECTS.length).padStart(2, '0')}
                        </span>
                        <span className="font-mono text-[9px] sm:text-[10px] lg:text-[11px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-orange-500/25 text-orange-400 font-bold border border-orange-500/35">
                          {project.category}
                        </span>
                      </div>
                    </div>

                    {/* Card Content Details */}
                    <div className="p-4 sm:p-5 md:p-6 lg:p-7 flex flex-col justify-between flex-1">
                      <div>
                        <h3 className="font-sans text-base sm:text-lg md:text-xl lg:text-[22px] font-bold tracking-tight text-white mb-1.5 sm:mb-2 leading-snug">
                          {project.title}
                        </h3>
                        <p className="font-sans text-xs sm:text-[13.5px] md:text-sm lg:text-[15px] text-gray-200 leading-relaxed line-clamp-4 sm:line-clamp-3 mb-4 sm:mb-5">
                          {project.description}
                        </p>
                      </div>

                      {/* Tech Stack & Action Footer */}
                      <div className="pt-3 md:pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
                        <div className="flex flex-wrap items-center gap-1.5 [&_svg]:!h-3.5 [&_svg]:!w-3.5 sm:[&_svg]:!h-4 sm:[&_svg]:!w-4">
                          {project.tools.map(({ name, Icon }) => (
                            <span
                              key={name}
                              title={name}
                              className="inline-flex items-center gap-1 px-2 py-1 md:px-2.5 md:py-1 rounded-md bg-white/10 border border-white/15 text-[10px] md:text-[11px] font-mono text-gray-200"
                            >
                              <Icon />
                              <span className="hidden sm:inline text-[9px] md:text-[10px]">{name}</span>
                            </span>
                          ))}
                        </div>

                        {(project.liveUrl || project.github || project.status) && (
                          <div className="flex items-center gap-2 shrink-0">
                            {[
                              project.liveUrl && {
                                label: 'Visit Site',
                                href: project.liveUrl,
                                Icon: Globe,
                              },
                              project.github && {
                                label: 'View Code',
                                href: project.github,
                                Icon: Github,
                              },
                            ]
                              .filter((action): action is { label: string; href: string; Icon: typeof Globe } => Boolean(action))
                              .map(({ label, href, Icon }) => (
                                <a
                                  key={label}
                                  href={href}
                                  target="_blank"
                                  rel="noreferrer"
                                  onClick={(e) => {
                                    if (!isActive || didDragRef.current) e.preventDefault();
                                  }}
                                  className={cn(
                                    'inline-flex items-center gap-1.5 px-3 py-1.5 md:px-3.5 md:py-2 rounded-lg text-[11px] md:text-xs font-mono font-bold uppercase tracking-wider transition-all duration-300 whitespace-nowrap',
                                    isActive
                                      ? 'bg-orange-500 hover:bg-orange-400 text-black shadow-[0_0_15px_rgba(249,115,22,0.4)]'
                                      : 'bg-white/10 text-white/50 cursor-pointer'
                                  )}
                                >
                                  <Icon size={13} />
                                  <span>{label}</span>
                                  <ArrowUpRight size={13} />
                                </a>
                              ))}
                            {!project.liveUrl && !project.github && project.status && (
                              <span
                                className={cn(
                                  'inline-flex items-center gap-1.5 px-3 py-1.5 md:px-3.5 md:py-2 rounded-lg text-[11px] md:text-xs font-mono font-bold uppercase tracking-wider whitespace-nowrap border',
                                  isActive
                                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.2)]'
                                    : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400/60'
                                )}
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                <span>{project.status}</span>
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Active Corner Accent */}
                    {isActive && (
                      <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-orange-500 rounded-tr-2xl pointer-events-none" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* 3. Navigation Controls & Indicator Bar (Bottom of screen) */}
        <motion.div
          style={{
            opacity: useTransform(scrollYProgress, [0.05, 0.1], [0, 1]),
            y: useTransform(scrollYProgress, [0.05, 0.1], [20, 0]),
          }}
          className="relative z-10 flex flex-col items-center gap-3 flex-shrink-0 px-4"
        >
          <div className="flex items-center gap-4 sm:gap-6">
            {/* Prev Button */}
            <button
              onClick={handlePrev}
              aria-label="Previous Project"
              className="w-10 h-10 rounded-full border border-white/15 bg-white/5 hover:bg-orange-500 hover:text-black hover:border-orange-500 text-white flex items-center justify-center transition-all duration-300 shadow-lg cursor-pointer"
            >
              <ChevronLeft size={20} />
            </button>

            {/* Dots / Indicators */}
            <div className="flex items-center gap-2">
              {PROJECTS.map((p, idx) => (
                <button
                  key={p.id}
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Go to project ${p.title}`}
                  className={cn(
                    'transition-all duration-300 rounded-full cursor-pointer',
                    idx === activeIndex
                      ? 'w-7 h-2 bg-orange-500 shadow-[0_0_10px_#f97316]'
                      : 'w-2 h-2 bg-white/20 hover:bg-white/40'
                  )}
                />
              ))}
            </div>

            {/* Next Button */}
            <button
              onClick={handleNext}
              aria-label="Next Project"
              className="w-10 h-10 rounded-full border border-white/15 bg-white/5 hover:bg-orange-500 hover:text-black hover:border-orange-500 text-white flex items-center justify-center transition-all duration-300 shadow-lg cursor-pointer"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </motion.div>

      </div>
    </section>
  );
}
