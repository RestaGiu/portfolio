"use client";

import * as React from "react";
import { motion, type Transition } from "framer-motion";
import { ArrowLeft, ArrowRight } from "@/components/Icons";
import { cn } from "@/lib/utils";

export interface PerspectiveCarouselItem {
  src: string;
  srcSet?: string;
  sizes?: string;
  title: string;
  alt?: string;
  aspectRatio?: number;
}

export interface PerspectiveCarouselProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  items: PerspectiveCarouselItem[];
  activeIndex?: number;
  defaultActiveIndex?: number;
  onActiveIndexChange?: (index: number) => void;
  loop?: boolean;
  slideWidth?: number;
  fitToViewport?: boolean;
  imageFit?: "cover" | "contain";
  rotationStep?: number;
  inactiveScale?: number;
  transition?: Transition;
  showControls?: boolean;
  showDots?: boolean;
  viewportClassName?: string;
  slideClassName?: string;
  slideButtonClassName?: string;
  imageClassName?: string;
  labelClassName?: string;
  controlsClassName?: string;
}

const DEFAULT_TRANSITION: Transition = {
  type: "spring",
  bounce: 0.14,
  duration: 0.9,
};

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

export function PerspectiveCarousel({
  items,
  activeIndex,
  defaultActiveIndex = 0,
  onActiveIndexChange,
  loop = false,
  slideWidth = 200,
  fitToViewport = false,
  imageFit = "cover",
  rotationStep = 60,
  inactiveScale = 0.85,
  transition = DEFAULT_TRANSITION,
  showControls = true,
  showDots = true,
  viewportClassName,
  slideClassName,
  slideButtonClassName,
  imageClassName,
  labelClassName,
  controlsClassName,
  className,
  onKeyDown,
  tabIndex,
  ...props
}: PerspectiveCarouselProps) {
  const carouselRef = React.useRef<HTMLDivElement>(null);
  const maxIndex = Math.max(0, items.length - 1);
  const [uncontrolledIndex, setUncontrolledIndex] = React.useState(() =>
    clamp(defaultActiveIndex, 0, maxIndex)
  );
  const currentIndex = clamp(activeIndex ?? uncontrolledIndex, 0, maxIndex);
  const [viewport, setViewport] = React.useState({ width: 0, height: 0 });
  const activeAspectRatio = Math.max(.5, items[currentIndex]?.aspectRatio ?? 3 / 4);
  const fittedSlideWidth = viewport.width
    ? Math.min(
        viewport.width * (viewport.width < 720 ? .96 : .68),
        Math.max(220, viewport.height - 154) * activeAspectRatio
      )
    : slideWidth;
  const safeSlideWidth = Math.max(96, fitToViewport ? fittedSlideWidth : slideWidth);
  const safeInactiveScale = clamp(inactiveScale, 0.5, 1);

  React.useEffect(() => {
    const element = carouselRef.current;
    if (!fitToViewport || !element) return;

    const updateViewport = () => {
      const { width, height } = element.getBoundingClientRect();
      setViewport({ width, height });
    };

    updateViewport();
    const observer = new ResizeObserver(updateViewport);
    observer.observe(element);
    return () => observer.disconnect();
  }, [fitToViewport]);

  const selectSlide = React.useCallback(
    (nextIndex: number) => {
      if (!items.length) {
        return;
      }

      const resolvedIndex = loop
        ? (nextIndex + items.length) % items.length
        : clamp(nextIndex, 0, maxIndex);

      if (activeIndex === undefined) {
        setUncontrolledIndex(resolvedIndex);
      }

      onActiveIndexChange?.(resolvedIndex);
    },
    [activeIndex, items.length, loop, maxIndex, onActiveIndexChange]
  );

  if (!items.length) {
    return null;
  }

  const isPreviousDisabled = !loop && currentIndex === 0;
  const isNextDisabled = !loop && currentIndex === maxIndex;
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);

    if (event.defaultPrevented) {
      return;
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      selectSlide(currentIndex - 1);
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      selectSlide(currentIndex + 1);
    }
  };

  return (
    <div
      ref={carouselRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="Perspective image carousel"
      tabIndex={tabIndex ?? 0}
      onKeyDown={handleKeyDown}
      className={cn("relative isolate h-full w-full overflow-hidden", className)}
      {...props}
    >
      <div
        className={cn("absolute inset-0 overflow-hidden", viewportClassName)}
        style={{ perspective: "1200px" }}
      >
        <div className="absolute left-1/2 top-1/2 -translate-y-1/2">
          <motion.div
            className="flex w-fit items-center"
            animate={{ x: -(currentIndex * safeSlideWidth + safeSlideWidth / 2) }}
            transition={transition}
          >
            {items.map((item, index) => {
            const isActive = currentIndex === index;

            return (
              <div
                key={`${item.src}-${index}`}
                className="shrink-0"
                style={{ width: safeSlideWidth, perspective: "1200px" }}
              >
                <motion.div
                  className={cn(
                    "flex w-full flex-col items-center gap-3 will-change-transform",
                    slideClassName
                  )}
                  animate={{
                    rotateY: (currentIndex - index) * rotationStep,
                    scale: isActive ? 1 : safeInactiveScale,
                  }}
                  transition={transition}
                  style={{ transformStyle: "preserve-3d" }}
                >
                  <button
                    type="button"
                    aria-label={`Show ${item.title}`}
                    aria-current={isActive ? "true" : undefined}
                    className={cn("w-full cursor-pointer", slideButtonClassName)}
                    style={{ aspectRatio: item.aspectRatio ?? 3 / 4 }}
                    onClick={() => selectSlide(index)}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      sizes={item.sizes}
                      srcSet={item.srcSet}
                      src={item.src}
                      alt={item.alt ?? item.title}
                      loading={isActive ? "eager" : "lazy"}
                      decoding="async"
                      fetchPriority={isActive ? "high" : "auto"}
                      draggable={false}
                      className={cn(
                        "h-full w-full select-none rounded-lg shadow-xl",
                        imageFit === "contain" ? "object-contain" : "object-cover",
                        imageClassName
                      )}
                    />
                  </button>

                  <motion.p
                    className={cn("whitespace-nowrap text-sm", labelClassName)}
                    animate={{
                      filter: isActive ? "blur(0px)" : "blur(2px)",
                      opacity: isActive ? 1 : 0,
                    }}
                    transition={transition}
                  >
                    {item.title}
                  </motion.p>
                </motion.div>
              </div>
            );
            })}
          </motion.div>
        </div>
      </div>

      {showControls && (
        <div
          className={cn(
            "absolute inset-x-1 bottom-5 z-10 mx-auto flex w-fit items-center justify-center gap-1 rounded-full border border-neutral-300/80 bg-neutral-200/70 px-1 text-neutral-700 shadow-sm backdrop-blur-sm dark:border-white/10 dark:bg-neutral-900/70 dark:text-neutral-100",
            controlsClassName
          )}
        >
          <button
            type="button"
            aria-label="Show previous slide"
            disabled={isPreviousDisabled}
            className="inline-flex size-11 items-center justify-center rounded-full transition-colors hover:bg-white/70 disabled:cursor-not-allowed disabled:opacity-35 dark:hover:bg-white/10"
            onClick={() => selectSlide(currentIndex - 1)}
          >
            <ArrowLeft />
          </button>

          {showDots && (
            <div className="flex items-center justify-center">
              {items.map((item, index) => (
                <button
                  key={`${item.title}-${index}`}
                  type="button"
                  aria-label={`Show slide ${index + 1}: ${item.title}`}
                  aria-current={currentIndex === index ? "true" : undefined}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full max-[380px]:w-8"
                  onClick={() => selectSlide(index)}
                >
                  <span className={cn("h-2 rounded-full bg-current transition-[width,opacity] duration-300", currentIndex === index ? "w-7 opacity-100" : "w-2 opacity-30")} />
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            aria-label="Show next slide"
            disabled={isNextDisabled}
            className="inline-flex size-11 items-center justify-center rounded-full transition-colors hover:bg-white/70 disabled:cursor-not-allowed disabled:opacity-35 dark:hover:bg-white/10"
            onClick={() => selectSlide(currentIndex + 1)}
          >
            <ArrowRight />
          </button>
        </div>
      )}
    </div>
  );
}

export default PerspectiveCarousel;
