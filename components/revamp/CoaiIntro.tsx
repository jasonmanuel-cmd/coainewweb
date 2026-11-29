"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";

const SEEN = "coai-brand-intro-v1";
const VIDEO = "/brand/coai-intro.mp4";

export function CoaiIntro() {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [open,setOpen] = useState(false);
  const [muted,setMuted] = useState(true);
  const finish = useCallback(() => {
    video.current?.pause();
    if (dialog.current?.open) dialog.current.close();
    setOpen(false);
  }, []);

  useEffect(() => {
    // Never interrupt a deep link, accessibility preference, or a returning visitor.
    if (window.location.hash || window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        (navigator as Navigator & {connection?: {saveData?: boolean}}).connection?.saveData ||
        document.visibilityState !== "visible") return;
    try { if (sessionStorage.getItem(SEEN)) return; } catch { /* storage unavailable */ }
    let active = true;
    const controller = new AbortController();
    const cancel = () => { active = false; controller.abort(); };
    window.addEventListener("pointerdown", cancel, {once:true});
    window.addEventListener("keydown", cancel, {once:true});
    const deadline = window.setTimeout(cancel, 1500);
    fetch(VIDEO,{method:"HEAD",signal:controller.signal}).then(r => {
      if (!active || !r.ok || !r.headers.get("content-type")?.includes("video/mp4")) return;
      try { sessionStorage.setItem(SEEN,"1"); } catch { /* nonpersistent mode */ }
      setOpen(true);
    }).catch(() => { /* absent file or failed network: homepage remains available */ }).finally(() => window.clearTimeout(deadline));
    return () => {
      cancel();
      window.clearTimeout(deadline);
      window.removeEventListener("pointerdown",cancel);
      window.removeEventListener("keydown",cancel);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const el = dialog.current;
    if (!el || typeof el.showModal !== "function") {finish(); return;}
    try { el.showModal(); } catch { finish(); return; }
    const timer = window.setTimeout(finish,13000);
    const player = video.current;
    if (player) {
      player.muted = true;
      player.play().catch(finish);
    }
    return () => {window.clearTimeout(timer); player?.pause(); if (el.open) el.close();};
  },[open,finish]);

  if (!open) return null;
  return <dialog className="cl-intro" ref={dialog} aria-label="COAI introduction" onCancel={e=>{e.preventDefault();finish();}}>
    <video ref={video} muted={muted} autoPlay playsInline preload="metadata" poster="/brand/coai-banner.webp"
      onEnded={finish} onError={finish} aria-label="COAI brand introduction">
      <source src={VIDEO} type="video/mp4"/>
    </video>
    <div className="cl-intro-controls">
      <button type="button" onClick={() => {if(video.current){video.current.muted=!video.current.muted;setMuted(video.current.muted);}}} aria-pressed={!muted}>{muted?"Enable sound":"Mute sound"}</button>
      <button type="button" className="cl-intro-skip" onClick={finish} autoFocus>Skip intro →</button>
    </div>
    <p className="cl-intro-note">Find the leak. Fix the leak. Run the system.</p>
  </dialog>;
}

/**
 * Brand images render visible by default. They are hidden only if the file actually fails to load.
 * (The old version stayed hidden until an onLoad handler ran, which never happens when the image
 * finishes loading before React hydrates, so the logo silently never appeared.)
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
  // Decorative: the accessible wordmark sits beside it.
  return <img ref={ref} className="cl-brand-mark" src="/brand/coai-mark.webp" alt="" width={50} height={37} hidden={failed} onError={onError} />;
}

export function CoaiBrandArtwork() {
  const { ref, failed, onError } = useBrandImage();
  return (
    <figure className="cl-brand-art" hidden={failed}>
      <img ref={ref} src="/brand/coai-banner.webp" alt="Chaotically Organized AI — Intelligent Business Infrastructure" width={1600} height={678} loading="lazy" onError={onError} />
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
