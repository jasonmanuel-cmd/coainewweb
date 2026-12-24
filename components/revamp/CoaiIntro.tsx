"use client";

import { Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";

const VIDEO = "/brand/coai-intro.mp4";
const OPEN_EVENT = "coai:open-intro";

/**
 * On-demand 12s brand signal film modal. Never ambushes visitors on page load;
 * opens cleanly when triggered via CoaiIntroTrigger.
 */
export function CoaiIntro() {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [open, setOpen] = useState(false);
  const [muted, setMuted] = useState(false);

  const finish = useCallback(() => {
    video.current?.pause();
    if (dialog.current?.open) dialog.current.close();
    setOpen(false);
  }, []);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const el = dialog.current;
    if (!el || typeof el.showModal !== "function") {
      finish();
      return;
    }
    try {
      el.showModal();
    } catch {
      finish();
      return;
    }
    const player = video.current;
    if (player) {
      player.currentTime = 0;
      player.muted = muted;
      player.play().catch(() => {
        player.muted = true;
        setMuted(true);
        player.play().catch(finish);
      });
    }
    return () => {
      player?.pause();
      if (el.open) el.close();
    };
  }, [open, finish, muted]);

  if (!open) return null;
  return (
    <dialog
      className="cl-intro"
      ref={dialog}
      aria-label="COAI brand film"
      onCancel={(e) => {
        e.preventDefault();
        finish();
      }}
    >
      <video
        ref={video}
        muted={muted}
        playsInline
        controls={false}
        preload="metadata"
        poster="/brand/coai-banner.webp"
        onEnded={finish}
        onError={finish}
        aria-label="COAI brand introduction"
      >
        <source src={VIDEO} type="video/mp4" />
      </video>
      <div className="cl-intro-controls">
        <button
          type="button"
          onClick={() => {
            if (video.current) {
              video.current.muted = !video.current.muted;
              setMuted(video.current.muted);
            }
          }}
          aria-pressed={!muted}
        >
          {muted ? "Unmute sound" : "Mute sound"}
        </button>
        <button type="button" className="cl-intro-skip" onClick={finish} autoFocus>
          Close film ×
        </button>
      </div>
      <p className="cl-intro-note">Understand the work. Set it up. Teach the crew.</p>
    </dialog>
  );
}

export function CoaiIntroTrigger({ className = "coai-film-btn" }: { className?: string }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => window.dispatchEvent(new CustomEvent(OPEN_EVENT))}
    >
      <Play size={15} aria-hidden="true" />
      <span>Watch 12s Signal Film</span>
    </button>
  );
}

/**
 * Brand images render visible by default. They are hidden only if the file actually fails to load.
 */
function useBrandImage() {
  const ref = useRef<HTMLImageElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, []);
  return { ref, failed, onError: () => setFailed(true) };
}

export function CoaiBrandMark() {
  const { ref, failed, onError } = useBrandImage();
  return (
    <img
      ref={ref}
      className="cl-brand-mark"
      src="/brand/coai-mark.webp"
      alt=""
      width={50}
      height={37}
      hidden={failed}
      onError={onError}
    />
  );
}

export function CoaiBrandArtwork() {
  const { ref, failed, onError } = useBrandImage();
  return (
    <figure className="cl-brand-art" hidden={failed}>
      <img
        ref={ref}
        src="/brand/coai-banner.webp"
        alt="Chaotically Organized AI — Intelligent Business Infrastructure"
        width={1600}
        height={678}
        loading="lazy"
        onError={onError}
      />
    </figure>
  );
}

/** Small banner for the footer. */
export function CoaiBanner({ width = 300, style }: { width?: number; style?: CSSProperties }) {
  const { ref, failed, onError } = useBrandImage();
  return (
    <img
      ref={ref}
      className="cl-brand-banner"
      src="/brand/coai-banner.webp"
      alt="Chaotically Organized AI — Intelligent Business Infrastructure"
      width={width}
      height={Math.round((width * 678) / 1600)}
      loading="lazy"
      hidden={failed}
      onError={onError}
      style={style}
    />
  );
}

export function CoaiFullLogo() {
  const { ref, failed, onError } = useBrandImage();
  return (
    <img
      ref={ref}
      src="/brand/coai-logo.webp"
      alt="Chaotically Organized AI — Intelligent Business Infrastructure"
      width={1100}
      height={733}
      loading="lazy"
      hidden={failed}
      onError={onError}
      style={{ width: "min(100%,520px)", height: "auto", margin: "20px 0", borderRadius: "8px" }}
    />
  );
}
