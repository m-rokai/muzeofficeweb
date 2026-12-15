"use client";

import { useEffect } from "react";
import { track } from "@vercel/analytics";
import {
  captureFirstTouchAttribution,
  decorateOptixLink,
} from "@/lib/analytics/attribution";

/**
 * Single delegated click listener that fires Vercel Analytics events for
 * tel:/mailto:/external CTA clicks. These are the dominant "false bounces"
 * on this site — single-pageview sessions that ended in a real conversion
 * (calling Muze, emailing access@, opening Maps for directions).
 */
export function EngagementTracker() {
  useEffect(() => {
    captureFirstTouchAttribution();

    // Optix links are decorated with UTM parameters just before the browser
    // reads the href. The href is rewritten on the *earliest* user intent
    // (pointer/touch down, context menu, Enter key) rather than on click only,
    // so middle-click, cmd/ctrl-click and "Open in new tab" all carry them too.
    // The page keeps normal anchor semantics; nothing calls preventDefault.
    function decorate(event: Event) {
      if (event instanceof KeyboardEvent && event.key !== "Enter") return;
      const target = event.target as HTMLElement | null;
      const link = target?.closest?.("a");
      if (!link) return;
      const cta = (link.closest("[data-cta]") as HTMLElement | null)?.dataset
        .cta;
      decorateOptixLink(link, cta, window.location.pathname);
    }

    function handler(event: MouseEvent) {
      decorate(event);
      const target = event.target as HTMLElement | null;
      if (!target) return;

      // CTA tracking via `data-cta`. Lives on whichever element we want
      // attributed (anchor or button), and beats href-pattern matching
      // because the same href can mean different things in different slots.
      const ctaEl = target.closest?.("[data-cta]") as HTMLElement | null;
      const cta = ctaEl?.dataset.cta;
      const location = ctaEl?.dataset.ctaLocation;
      if (ctaEl) {
        if (cta) {
          track("cta_click", {
            cta,
            source_path: window.location.pathname,
            ...(location ? { location } : {}),
          });
        }
      }

      const link = target.closest?.("a");
      if (!link) return;

      const href = link.getAttribute("href");
      if (!href) return;

      if (href.startsWith("tel:")) {
        track("phone_click", { number: href.replace("tel:", "") });
        return;
      }

      if (href.startsWith("mailto:")) {
        track("email_click", { address: href.replace("mailto:", "") });
        return;
      }

      if (href.startsWith("http")) {
        try {
          const url = new URL(href);
          if (url.hostname === window.location.hostname) return;
          track("outbound_click", {
            host: url.host,
            source_path: window.location.pathname,
            ...(cta ? { cta } : {}),
            ...(location ? { location } : {}),
          });
        } catch {
          // Ignore malformed URLs.
        }
      }
    }

    const decorateEvents = [
      "pointerdown",
      "touchstart",
      "contextmenu",
      "auxclick",
      "keydown",
    ] as const;
    for (const name of decorateEvents) {
      document.addEventListener(name, decorate, { capture: true, passive: true });
    }
    document.addEventListener("click", handler, { capture: true });
    return () => {
      for (const name of decorateEvents) {
        document.removeEventListener(name, decorate, { capture: true });
      }
      document.removeEventListener("click", handler, { capture: true });
    };
  }, []);

  return null;
}
