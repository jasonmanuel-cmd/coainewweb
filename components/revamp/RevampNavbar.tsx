"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { ArrowRight, Phone } from "lucide-react";
import Link from "next/link";
import { CoaiBrandMark } from "@/components/revamp/CoaiIntro";
import { CONTACT } from "@/lib/site";

export function RevampNavbar() {
  const [open,setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  useEffect(()=>{
    if(!open) return;
    function dismiss(event:Event) {
      if (!header.current?.contains(event.target as Node)) setOpen(false);
    }
    function escape(event:KeyboardEvent) {
      if(event.key==="Escape"){ setOpen(false); toggle.current?.focus(); }
    }
    document.addEventListener("keydown",escape);
    document.addEventListener("pointerdown",dismiss);
    document.addEventListener("focusin",dismiss);
    return ()=>{
      document.removeEventListener("keydown",escape);
      document.removeEventListener("pointerdown",dismiss);
      document.removeEventListener("focusin",dismiss);
    };
  },[open]);
  return (
    <header ref={header} className="cl-nav" onClick={e=>{if((e.target as Element).closest("a")) setOpen(false)}}>
      <nav className="cl-shell cl-nav-inner" aria-label="Primary navigation">
        <Link className="cl-wordmark cl-brand-lockup" href="/" aria-label="COAI home">
          <CoaiBrandMark />
          <span>
            <strong>COAI<b>.</b></strong>
            <small>Chaotically Organized AI</small>
          </span>
        </Link>

        <button type="button" ref={toggle} className="site-menu" aria-expanded={open} aria-controls="site-navigation" onClick={()=>setOpen(!open)}>
          {open?<X size={19}/>:<Menu size={19}/>} {open?"Close":"Menu"}
        </button>
        <div id="site-navigation" className="cl-nav-links" data-open={open}>
          <Link href="/business-transition">Owner-Away Test</Link>
          <Link href="/ai-for-small-business">AI Help</Link>
          <Link href="/work">Work</Link>
          <Link href="/website-design">Websites</Link>

          <Link href="/#solutions">Solutions</Link>
          <Link href="/about">About</Link>
          <Link href="/#faq">FAQ</Link>
          <a className="cl-nav-phone" href={`tel:${CONTACT.phoneE164}`}>
            <Phone size={14} aria-hidden="true" />
            <span>{CONTACT.phoneDisplay}</span>
          </a>
          <Link className="cl-button" href="/intake?pkg=scorecard">
            Free Scorecard <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </nav>
    </header>
  );
}
