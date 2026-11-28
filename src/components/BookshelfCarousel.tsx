"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { BookItem, bookstoreConfig } from "@/data/catalog";

interface BookshelfCarouselProps {
  books: BookItem[];
  onSelectBook: (book: BookItem) => void;
  onEnquireBook: (book: BookItem) => void;
  isModalOpen: boolean;
  revealImmediatelySignal: number;
  carouselRef?: React.RefObject<HTMLElement>;
}

const REVEAL_DELAY_MS = 20;
const POPUP_DURATION_MS = 600;
const AUTOPLAY_INTERVAL_MS = 4000;

const CARD_BRAND_SURFACES = [
  "bg-[#eef5ff]",
  "bg-[#e8faf9]",
  "bg-[#f0f4ff]",
  "bg-[#eaf7fd]",
  "bg-[#e9faf5]",
  "bg-[#edf3ff]",
];

export function BookshelfCarousel({
  books,
  onSelectBook,
  onEnquireBook,
  isModalOpen,
  revealImmediatelySignal,
  carouselRef,
}: BookshelfCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isRevealed, setIsRevealed] = useState(false);
  const [hasRevealFinished, setHasRevealFinished] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isUserPaused, setIsUserPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocusedWithin, setIsFocusedWithin] = useState(false);
  const [isSwiping, setIsSwiping] = useState(false);
  const [interactionNonce, setInteractionNonce] = useState(0);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const swipeConsumedClickRef = useRef(false);

  const syncedWords = useMemo(() => {
    const tokens = bookstoreConfig.heroSubtitle.split(/\s+/).filter(Boolean);
    const weights = tokens.map((token) => {
      const base = token.replace(/[^a-zA-Z0-9]/g, "").length + 2;
      const pause = token.endsWith(".") ? 6 : token.endsWith(",") ? 3 : 0;
      return base + pause;
    });
    const totalWeight = weights.reduce((acc, w) => acc + w, 0) || 1;
    let running = 0;
    return tokens.map((word, idx) => {
      const start = running / totalWeight;
      running += weights[idx];
      const end = running / totalWeight;
      return { word, start, end };
    });
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const syncProgress = () => {
      const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
      setAudioProgress(dur > 0 ? Math.min(1, audio.currentTime / dur) : 0);
    };

    const handleEnded = () => {
      setIsAudioPlaying(false);
      setAudioProgress(0);
    };

    const handlePause = () => setIsAudioPlaying(false);
    const handlePlay = () => setIsAudioPlaying(true);

    audio.addEventListener("loadedmetadata", syncProgress);
    audio.addEventListener("timeupdate", syncProgress);
    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("pause", handlePause);
    audio.addEventListener("play", handlePlay);

    let rafId = 0;
    const tick = () => {
      if (!audio.paused && !audio.ended) {
        syncProgress();
        rafId = window.requestAnimationFrame(tick);
      }
    };
    if (isAudioPlaying) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      audio.removeEventListener("loadedmetadata", syncProgress);
      audio.removeEventListener("timeupdate", syncProgress);
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("pause", handlePause);
      audio.removeEventListener("play", handlePlay);
    };
  }, [isAudioPlaying]);

  useEffect(() => {
    if (isModalOpen && audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause();
    }
  }, [isModalOpen]);

  const toggleDescriptionAudio = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused || audio.ended) {
      if (audio.ended) {
        audio.currentTime = 0;
      }
      audio.play().catch(() => {
        setIsAudioPlaying(false);
      });
    } else {
      audio.pause();
    }
  }, []);

  const total = books.length;

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const applyPreference = () => {
      if (media.matches) {
        setPrefersReducedMotion(true);
        setIsRevealed(true);
        setHasRevealFinished(true);
        setIsUserPaused(true);
      } else {
        setPrefersReducedMotion(false);
      }
    };

    applyPreference();
    media.addEventListener("change", applyPreference);

    if (media.matches) {
      return () => media.removeEventListener("change", applyPreference);
    }

    const revealTimer = window.setTimeout(() => {
      setIsRevealed(true);
    }, REVEAL_DELAY_MS);

    const autoplayStartTimer = window.setTimeout(() => {
      setHasRevealFinished(true);
    }, REVEAL_DELAY_MS + POPUP_DURATION_MS);

    return () => {
      media.removeEventListener("change", applyPreference);
      window.clearTimeout(revealTimer);
      window.clearTimeout(autoplayStartTimer);
    };
  }, []);

  useEffect(() => {
    if (revealImmediatelySignal > 0) {
      setIsRevealed(true);
      setHasRevealFinished(true);
    }
  }, [revealImmediatelySignal]);

  const stepNext = useCallback(() => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const stepPrev = useCallback(() => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const handleManualNext = useCallback(() => {
    stepNext();
    setInteractionNonce((n) => n + 1);
  }, [stepNext]);

  const handleManualPrev = useCallback(() => {
    stepPrev();
    setInteractionNonce((n) => n + 1);
  }, [stepPrev]);

  const isAutoplayActive =
    hasRevealFinished &&
    !isUserPaused &&
    !isHovered &&
    !isFocusedWithin &&
    !isSwiping &&
    !isModalOpen &&
    total > 1;

  useEffect(() => {
    if (!isAutoplayActive) return;

    const timer = window.setInterval(() => {
      stepNext();
    }, AUTOPLAY_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [isAutoplayActive, stepNext, interactionNonce]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      handleManualNext();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      handleManualPrev();
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    pointerStartRef.current = { x: e.clientX, y: e.clientY };
    swipeConsumedClickRef.current = false;
    setIsSwiping(true);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current;
    pointerStartRef.current = null;
    setIsSwiping(false);

    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;

    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      swipeConsumedClickRef.current = true;
      if (dx < 0) {
        handleManualNext();
      } else {
        handleManualPrev();
      }
      window.setTimeout(() => {
        swipeConsumedClickRef.current = false;
      }, 80);
    }
  };

  const handlePointerCancel = () => {
    pointerStartRef.current = null;
    setIsSwiping(false);
  };

  const handleFocus = () => {
    setIsFocusedWithin(true);
  };

  const handleBlur = (e: React.FocusEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setIsFocusedWithin(false);
    }
  };

  const activeBook = books[activeIndex];

  return (
    <section
      id="bookshelf"
      ref={carouselRef}
      tabIndex={-1}
      aria-roledescription="carousel"
      aria-label="Featured bookstore shelf"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      className="airoboskills-hero-bg relative w-full select-none outline-none"
      data-revealed={isRevealed ? "true" : "false"}
      data-active-index={activeIndex}
      data-autoplay={isAutoplayActive ? "playing" : "paused"}
    >
      {/* Split Hero Band */}
      <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-8 px-4 pb-8 pt-6 sm:px-6 lg:min-h-[480px] lg:grid-cols-12 lg:gap-8 lg:px-10 lg:pb-10 lg:pt-8 xl:px-14">
        {/* Left Copy + Dynamic Book Description + Action Pills */}
        <div className="text-center lg:col-span-5 lg:text-left">
          <h1 className="font-serif text-4xl font-extrabold leading-[1.06] tracking-tight text-[#062863] sm:text-5xl lg:text-[54px] xl:text-[62px]">
            <span className="block">Small books.</span>
            <span className="inline-flex items-center justify-center gap-2.5 lg:justify-start">
              <span>Big</span>
              {/* Teal 3-ray circuit burst */}
              <svg
                viewBox="0 0 34 34"
                className="h-8 w-8 text-[#12b5b0] sm:h-9 sm:w-9"
                fill="none"
                aria-hidden="true"
              >
                <path d="M7 13L20 4" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
                <path d="M9 21L29 14" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
                <path d="M9 28L25 29" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
              </svg>
            </span>
            <span className="block bg-gradient-to-r from-[#0057d9] to-[#12b5b0] bg-clip-text text-transparent">
              discoveries.
            </span>
          </h1>

          <div className="mx-auto mt-4 max-w-lg lg:mx-0">
            {activeBook ? (
              <div className="mb-2 inline-flex flex-wrap items-center justify-center gap-2 lg:justify-start">
                <span className="rounded-full border border-[#12b5b0]/30 bg-[#e6faf9] px-3 py-0.5 text-xs font-bold text-[#097b78]">
                  {activeBook.title}
                </span>
                {activeBook.genre ? (
                  <span className="text-xs font-semibold text-[#56657a]">
                    {activeBook.genre}
                  </span>
                ) : null}
              </div>
            ) : null}

            {bookstoreConfig.heroAudioUrl ? (
              <audio
                ref={audioRef}
                src={bookstoreConfig.heroAudioUrl}
                preload="metadata"
              />
            ) : null}

            <p
              className="text-sm font-medium leading-relaxed text-[#334155] sm:text-[15px]"
              data-audio-synced={isAudioPlaying || audioProgress > 0 ? "active" : "idle"}
            >
              {isAudioPlaying || audioProgress > 0
                ? syncedWords.map((token, idx) => {
                    const isCurrent =
                      audioProgress >= token.start && audioProgress < token.end;
                    const isSpoken = audioProgress >= token.end;
                    return (
                      <React.Fragment key={`${idx}-${token.word}`}>
                        <span
                          className={`rounded-sm transition-colors duration-150 ${
                            isCurrent
                              ? "bg-[#12b5b0]/20 px-0.5 font-bold text-[#0057d9]"
                              : isSpoken
                                ? "text-[#062863]"
                                : "text-[#64748b]"
                          }`}
                        >
                          {token.word}
                        </span>
                        {idx < syncedWords.length - 1 ? " " : ""}
                      </React.Fragment>
                    );
                  })
                : bookstoreConfig.heroSubtitle}
            </p>
          </div>

          {activeBook ? (
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              {bookstoreConfig.heroAudioUrl ? (
                <button
                  type="button"
                  onClick={toggleDescriptionAudio}
                  aria-pressed={isAudioPlaying}
                  aria-label={isAudioPlaying ? "Pause description audio" : "Play description audio"}
                  className={`inline-flex min-w-[124px] items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white shadow-[0_10px_24px_-6px_rgba(0,87,217,0.45)] transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0057d9] ${
                    isAudioPlaying
                      ? "bg-gradient-to-r from-[#0057d9] to-[#12b5b0] hover:brightness-95"
                      : "bg-[#0057d9] hover:bg-[#0044b3]"
                  }`}
                >
                  {isAudioPlaying ? (
                    <>
                      <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                      <span>Play</span>
                    </>
                  )}
                </button>
              ) : null}

              {activeBook.purchaseUrl ? (
                <a
                  href={activeBook.purchaseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center rounded-full border-2 border-[#062863] bg-white px-6 py-2.5 text-sm font-bold text-[#062863] transition hover:border-[#12b5b0] hover:bg-[#e8faf9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#062863]"
                >
                  Purchase book
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => onEnquireBook(activeBook)}
                  className="inline-flex items-center justify-center rounded-full border-2 border-[#062863] bg-white px-6 py-2.5 text-sm font-bold text-[#062863] transition hover:border-[#12b5b0] hover:bg-[#e8faf9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#062863]"
                >
                  Purchase book
                </button>
              )}
            </div>
          ) : null}
        </div>

        {/* Right Curved Studio Pedestal Stage */}
        <div
          className="relative lg:col-span-7"
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
        >
          <div className="hero-stage-curve relative flex h-[340px] w-full items-center justify-center overflow-hidden px-12 shadow-[0_24px_48px_-16px_rgba(6,40,99,0.28)] touch-pan-y sm:h-[395px] lg:h-[430px] xl:h-[470px]">
            {/* Subtle circuit ring watermark matching AiRoboskills logo */}
            <svg
              viewBox="0 0 240 240"
              className="pointer-events-none absolute -right-10 -top-10 h-64 w-64 text-white/10"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="120" cy="120" r="95" stroke="currentColor" strokeWidth="3" />
              <circle cx="52" cy="54" r="10" stroke="currentColor" strokeWidth="4" />
            </svg>

            {/* Vibrant Teal arch behind left side of book */}
            <svg
              viewBox="0 0 180 230"
              className="pointer-events-none absolute bottom-14 left-12 h-48 w-36 text-[#2dd4bf]/75 sm:left-24 sm:h-56 sm:w-44"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M25 230V100C25 53 60 20 95 20C130 20 160 53 160 100V230"
                stroke="currentColor"
                strokeWidth="36"
                strokeLinecap="butt"
              />
            </svg>

            {/* Glowing Cyan/Teal 3D sphere on right */}
            <div
              className="pointer-events-none absolute bottom-16 right-8 h-16 w-16 rounded-full shadow-lg sm:right-14 sm:h-20 sm:w-20"
              style={{
                background:
                  "radial-gradient(circle at 32% 28%, #5eead4 0%, #12b5b0 58%, #0c6e72 100%)",
              }}
              aria-hidden="true"
            />

            {/* Sleek Teal/Ice Studio Pedestal */}
            <svg
              viewBox="0 0 380 86"
              className="pointer-events-none absolute bottom-3 left-1/2 w-[310px] -translate-x-1/2 drop-shadow-xl sm:w-[370px]"
              fill="none"
              aria-hidden="true"
            >
              <ellipse cx="190" cy="54" rx="176" ry="26" fill="#0d8c88" />
              <ellipse cx="190" cy="40" rx="176" ry="26" fill="#18cbc5" />
              <ellipse cx="190" cy="40" rx="120" ry="13" fill="#062863" opacity="0.14" />
            </svg>

            {/* Left Arrow */}
            <button
              type="button"
              onClick={handleManualPrev}
              aria-label="Previous book"
              className="absolute left-3 top-1/2 z-30 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#062863] shadow-md transition hover:scale-105 hover:text-[#0057d9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#12b5b0] sm:left-5 sm:h-11 sm:w-11"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>

            {/* Featured Active Book Standing on Pedestal */}
            {activeBook ? (
              <button
                key={activeBook.id}
                type="button"
                data-book-id={activeBook.id}
                onClick={() => {
                  if (!isRevealed || swipeConsumedClickRef.current) return;
                  onSelectBook(activeBook);
                }}
                aria-label={`Read ${activeBook.samplePages.length}-page sample of ${activeBook.title}`}
                style={{
                  aspectRatio: `${activeBook.coverWidth} / ${activeBook.coverHeight}`,
                  transform: isRevealed
                    ? "translate3d(0, 0, 0) scale(1)"
                    : "translate3d(0, 95%, 0) scale(0.92)",
                  opacity: isRevealed ? 1 : 0,
                  transition: prefersReducedMotion
                    ? "none"
                    : "transform 600ms cubic-bezier(0.22, 1.15, 0.36, 1), opacity 450ms ease-out",
                }}
                className="group relative z-20 mb-10 block h-[245px] cursor-pointer rounded-md shadow-[0_24px_38px_-10px_rgba(4,20,58,0.52)] ring-1 ring-white/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#12b5b0] sm:h-[295px] lg:h-[325px] xl:h-[355px]"
              >
                <span className="relative block h-full w-full overflow-hidden rounded-md bg-white transition-transform duration-300 group-hover:-translate-y-1">
                  <img
                    src={activeBook.cover}
                    alt={`${activeBook.title} by ${activeBook.author}`}
                    width={activeBook.coverWidth}
                    height={activeBook.coverHeight}
                    draggable={false}
                    className="block h-full w-full object-contain"
                  />
                  <span
                    className="book-spine-sheen pointer-events-none absolute inset-0"
                    aria-hidden="true"
                  />
                </span>
              </button>
            ) : null}

            {/* Right Arrow */}
            <button
              type="button"
              onClick={handleManualNext}
              aria-label="Next book"
              className="absolute right-3 top-1/2 z-30 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#062863] shadow-md transition hover:scale-105 hover:text-[#0057d9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#12b5b0] sm:right-5 sm:h-11 sm:w-11"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom "Explore the bookshelf" Row */}
      <div
        id="explore-shelf"
        className="mx-auto w-full max-w-[1440px] scroll-mt-20 px-4 pb-10 pt-2 sm:px-6 lg:px-10 xl:px-14"
      >
        <div className="mb-5 inline-block">
          <h2 className="font-serif text-xl font-extrabold tracking-tight text-[#062863] sm:text-2xl">
            Explore the bookshelf
          </h2>
          {/* Cobalt-to-Teal brush stroke underline */}
          <svg
            viewBox="0 0 180 12"
            className="-mt-0.5 h-3 w-40"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="shelfUnderline" x1="0" y1="0" x2="180" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#0057d9" />
                <stop offset="100%" stopColor="#12b5b0" />
              </linearGradient>
            </defs>
            <path
              d="M3 8C48 2 115 2 176 7"
              stroke="url(#shelfUnderline)"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          role="group"
          aria-label="Choose a book from the shelf"
        >
          {books.map((book, idx) => {
            const active = idx === activeIndex;
            const brandSurface =
              CARD_BRAND_SURFACES[idx % CARD_BRAND_SURFACES.length];

            return (
              <div key={book.id} className="flex flex-col items-center">
                <button
                  type="button"
                  data-shelf-book-id={book.id}
                  aria-label={`Select ${book.title}`}
                  aria-current={active ? "true" : undefined}
                  onClick={() => {
                    if (active) {
                      onSelectBook(book);
                    } else {
                      setActiveIndex(idx);
                      setInteractionNonce((n) => n + 1);
                    }
                  }}
                  style={{
                    transform: isRevealed
                      ? "translate3d(0, 0, 0)"
                      : "translate3d(0, 24px, 0)",
                    opacity: isRevealed ? 1 : 0,
                    transition: prefersReducedMotion
                      ? "none"
                      : "transform 520ms cubic-bezier(0.22, 1.15, 0.36, 1), opacity 420ms ease-out",
                  }}
                  className={`group flex h-full w-full items-center gap-3.5 rounded-2xl border-2 p-3.5 text-left transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0057d9] ${
                    active
                      ? "border-[#0057d9] bg-white shadow-[0_10px_24px_-8px_rgba(0,87,217,0.28)]"
                      : `border-[#dbe7f5]/80 ${brandSurface} hover:border-[#12b5b0] hover:bg-white hover:shadow-sm`
                  }`}
                >
                  <div
                    style={{
                      aspectRatio: `${book.coverWidth} / ${book.coverHeight}`,
                    }}
                    className="relative h-24 shrink-0 overflow-hidden rounded shadow-sm ring-1 ring-black/10"
                  >
                    <img
                      src={book.cover}
                      alt={book.title}
                      width={book.coverWidth}
                      height={book.coverHeight}
                      draggable={false}
                      className="block h-full w-full object-contain transition-transform duration-200 group-hover:scale-105"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-extrabold leading-tight text-[#062863]">
                        {book.title}
                      </p>
                    </div>
                    <p className="mt-1 text-xs font-medium leading-relaxed text-[#475569]">
                      {book.shortDescription}
                    </p>
                    <p className="mt-1.5 text-[11px] font-bold text-[#0057d9]">
                      {active ? "Click again to preview 6 pages →" : "Select to view on stage"}
                    </p>
                  </div>
                </button>

                {/* Active cobalt-to-teal indicator pill */}
                <div
                  className={`mt-2 h-1.5 w-10 rounded-full bg-gradient-to-r from-[#0057d9] to-[#12b5b0] transition-opacity ${
                    active ? "opacity-100" : "opacity-0"
                  }`}
                  aria-hidden="true"
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
