"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarCheck, IdCard, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { track } from "@vercel/analytics";
import {
  FREE_WORKDAY_PATHS,
  FREE_WORKDAY_TERM_BULLETS,
} from "@/lib/data/free-workday";

const DISMISS_KEY = "muze-free-workday-popup-dismissed-v1";

export function FreeWorkdayPopup() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const eligible = FREE_WORKDAY_PATHS.has(pathname);

  useEffect(() => {
    if (!eligible || dismissed) return;

    try {
      if (window.localStorage.getItem(DISMISS_KEY) === "true") return;
    } catch {
      // The popup can still be dismissed for this visit if storage is unavailable.
    }

    const timer = window.setTimeout(() => {
      setVisible(true);
      track("free_workday_popup_shown", {
        source_path: window.location.pathname,
      });
    }, 6000);
    return () => {
      window.clearTimeout(timer);
      // Leaving an eligible page re-arms the delay instead of re-showing instantly.
      setVisible(false);
    };
  }, [eligible, dismissed]);

  function dismiss(reason?: "close" | "no_thanks") {
    if (reason) {
      track("free_workday_popup_dismissed", {
        source_path: window.location.pathname,
        method: reason,
      });
    }
    setVisible(false);
    setDismissed(true);
    try {
      window.localStorage.setItem(DISMISS_KEY, "true");
    } catch {
      // Keep the popup dismissed until this component unmounts.
    }
  }

  if (!eligible || !visible || dismissed) return null;

  return (
    <aside
      aria-labelledby="free-workday-popup-title"
      aria-describedby="free-workday-popup-terms"
      className="fixed inset-x-4 bottom-[84px] z-40 mx-auto max-w-[420px] overflow-hidden rounded-2xl border border-[#E6E4DF] bg-[#FAFAF7] shadow-[0_20px_60px_rgba(26,26,26,0.22)] md:inset-x-auto md:bottom-6 md:right-6 md:mx-0 md:w-[420px]"
    >
      <div className="h-1.5 bg-[#EAA820]" />
      <div className="relative">
        <button
          type="button"
          onClick={() => dismiss("close")}
          aria-label="Dismiss free workday offer"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-[#D9D6CF] bg-[#ECEAE4] text-[#1A1A1A] shadow-sm transition-colors hover:bg-[#1A1A1A] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A1A1A]"
        >
          <X className="h-5 w-5" strokeWidth={2.5} aria-hidden="true" />
        </button>
        <div className="max-h-[calc(100dvh-110px)] overflow-y-auto p-5 pr-14 md:p-6 md:pr-14">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8A6000]">
            For Nevada residents
          </p>
          <h2
            id="free-workday-popup-title"
            className="mt-2 text-2xl font-semibold leading-tight text-[#1A1A1A]"
          >
            Tour the space. Work here free for a day.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#555550]">
            Tour our Las Vegas workspace, then stay and try coworking. Bring
            your laptop; the day is on us.
          </p>
          <div
            id="free-workday-popup-terms"
            className="mt-4 rounded-xl border border-[#EAA820] bg-[#FFF3D1] p-3"
          >
            <ul className="space-y-2">
              {FREE_WORKDAY_TERM_BULLETS.map((term, index) => {
                const TermIcon = index === 0 ? CalendarCheck : IdCard;
                return (
                  <li
                    key={term}
                    className="flex items-start gap-2 text-sm font-bold leading-snug text-[#1A1A1A]"
                  >
                    <TermIcon
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#8A6000]"
                      aria-hidden="true"
                    />
                    <span>{term}</span>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Link
              href="/book-a-tour"
              onClick={() => {
                track("free_workday_popup_cta_click", {
                  source_path: window.location.pathname,
                  cta: "book_tour",
                });
                dismiss();
              }}
              data-cta="book_tour"
              data-cta-location="free_workday_popup"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#1A1A1A] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#333] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A1A1A]"
            >
              Book your tour{" "}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => dismiss("no_thanks")}
              className="min-h-11 text-sm font-medium text-[#555550] underline underline-offset-4 transition-colors hover:text-[#1A1A1A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A1A1A]"
            >
              No thanks
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
