"use client";

import { getImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ProjectImage } from "@/content/site";
import { Close } from "./Icons";
import { useLocale } from "./LocaleProvider";
import { PerspectiveCarousel } from "./ui/perspective-carousel";

/** Full-screen image viewer. Mount it to open; it returns focus to the trigger when it closes. */
export function ProjectLightbox({ images, title, initialIndex, onClose }: { images: ProjectImage[]; title: string; initialIndex: number; onClose: () => void }) {
  const { ui } = useLocale().content;
  const [current, setCurrent] = useState(initialIndex);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const trigger = document.activeElement as HTMLElement | null;
    const move = (delta: number) => setCurrent((value) => (value + delta + images.length) % images.length);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCloseRef.current();
      if (event.key === "ArrowLeft" && !event.defaultPrevented) move(-1);
      if (event.key === "ArrowRight" && !event.defaultPrevented) move(1);
      if (event.key === "Tab" && dialogRef.current) {
        const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLButtonElement>("button:not(:disabled)"));
        const first = focusable[0];
        const last = focusable.at(-1);
        if (!first || !last) return;
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    closeRef.current?.focus();
    document.body.classList.add("lightbox-open");
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.classList.remove("lightbox-open");
      window.removeEventListener("keydown", onKey);
      trigger?.focus({ preventScroll: true });
    };
  }, [images.length]);

  return createPortal(
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={`${title} ${ui.imageViewer}`} onMouseDown={(event) => { if (event.currentTarget === event.target) onClose(); }}>
      <div ref={dialogRef} className="lightbox-dialog">
        <div className="lightbox-toolbar">
          <span>{String(current + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}</span>
          <button ref={closeRef} type="button" className="lightbox-close" onClick={onClose} aria-label={ui.closeImageViewer}><Close /></button>
        </div>
        <PerspectiveCarousel items={images.map((image) => {
          const { src, srcSet, sizes } = getImageProps({ src: image.src!, alt: image.alt, width: 2227, height: Math.round(2227 / (image.aspectRatio ?? 1)), sizes: "(max-width: 720px) 96vw, 68vw" }).props;
          return { src, srcSet, sizes, title: image.caption || image.alt, alt: image.alt, aspectRatio: image.aspectRatio };
        })} activeIndex={current} onActiveIndexChange={setCurrent} loop fitToViewport imageFit="contain" rotationStep={34} inactiveScale={.78} transition={{ type: "spring", bounce: .1, duration: .58 }} className="perspective-gallery" viewportClassName="perspective-gallery-viewport" slideClassName="perspective-gallery-slide" imageClassName="perspective-gallery-image" labelClassName="perspective-gallery-label" controlsClassName="!border-white/25 !bg-[#102d27]/90 !text-white !shadow-none" />
      </div>
    </div>,
    document.body,
  );
}
