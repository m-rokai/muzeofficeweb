import type { Metadata } from "next";
import {
  CalendarCheck,
  MapPin,
  Handshake,
  Phone,
  Clock,
} from "lucide-react";
import { buttonVariants } from "@/lib/utils/button-variants";
import { cn } from "@/lib/utils";
import { Section } from "@/components/layout/section";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { CTASection } from "@/components/marketing/cta-section";
import { Card, CardContent } from "@/components/ui/card";
import { ContactForm } from "@/components/forms/contact-form";
import {
  getContactLocationOptions,
  getDefaultContactLocationId,
} from "@/lib/data/contact-locations";
import { GoogleReviewsBadge } from "@/components/marketing/google-reviews-badge";
import { LocalBusinessSchema } from "@/components/seo/local-business-schema";
import { getLocation } from "@/lib/data/locations";
import { FadeIn, StaggerContainer, StaggerItem } from "@/components/marketing/animate";
import { BRAND, OG_DEFAULTS } from "@/lib/utils/constants";
import {
  FREE_WORKDAY_TERMS_LONG,
  FREE_WORKDAY_TERM_BULLETS,
} from "@/lib/data/free-workday";

export const metadata: Metadata = {
  title: "Book a Tour & Free Workday — Las Vegas Workspace",
  description:
    "Tour Muze Office Las Vegas, then work free for a day. One-time offer for Nevada residents; bring a valid Nevada ID to your tour. Book online.",
  alternates: { canonical: "/book-a-tour", types: { "text/markdown": "/book-a-tour.md" } },
  openGraph: { ...OG_DEFAULTS, type: "website", url: "/book-a-tour" },
};

const steps = [
  {
    icon: <CalendarCheck className="h-6 w-6" />,
    title: "1. Pick a time",
    description:
      "Choose an available tour time in our Optix scheduler, or call us if you need a custom visit. Tours typically take 20-30 minutes.",
  },
  {
    icon: <MapPin className="h-6 w-6" />,
    title: "2. Visit the space",
    description:
      "Walk through the coworking floor, private offices, meeting rooms, and our on-site cafe. Ask anything.",
  },
  {
    icon: <Handshake className="h-6 w-6" />,
    title: "3. Work here for a day",
    description:
      "After your tour, work in our coworking space free for a day. Nevada residents only, one time: show a valid Nevada ID at your tour. Get a feel for Muze before choosing a membership.",
  },
];

export default function BookATourPage() {
  const lasVegas = getLocation("las-vegas");

  return (
    <>
      <LocalBusinessSchema locationId="las-vegas" />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Book a Tour", href: "/book-a-tour" },
        ]}
      />
      {/* Hero */}
      <Section>
        <div className="mx-auto max-w-[800px] text-center">
          <FadeIn>
            <h1 className="font-[family-name:var(--font-plus-jakarta)] text-4xl font-semibold md:text-5xl">
              Tour Muze Office, Then Work Here Free for a Day
            </h1>
          </FadeIn>
          <FadeIn delay={0.1}>
            <p className="mt-4 text-base text-[#74726D] md:text-lg">
              Visit our Las Vegas workspace at 6860 Bermuda Rd, Suite 200.
              See the desks, offices, meeting rooms, and cafe, then stay and try
              coworking for a day on us.
            </p>
          </FadeIn>
          <FadeIn delay={0.2}>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-sm text-[#74726D]">
              <span className="flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-[#EAA820]" />
                20-30 minutes
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[#EAA820]" />
                6860 Bermuda Rd, Suite 200
              </span>
              <span className="flex items-center gap-1.5">
                <Phone className="h-4 w-4 text-[#EAA820]" />
                (702) 370-7515
              </span>
            </div>
          </FadeIn>
          <FadeIn delay={0.3}>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <a
                href={BRAND.booking.tourUrl}
                data-cta="book_tour"
                data-cta-location="book_tour_hero"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "rounded-xl bg-[#EAA820] px-8 text-[#1A1A1A] hover:bg-[#C17A28] h-14 text-base font-semibold"
                )}
              >
                Schedule Instantly
              </a>
              <a
                href="tel:+17023707515"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "rounded-xl h-14 px-8 text-base"
                )}
              >
                Call (702) 370-7515
              </a>
            </div>
            <div className="mx-auto mt-6 max-w-[560px] rounded-xl border border-[#EAA820]/50 bg-[#FFF6DD] p-4 text-left">
              <p className="text-sm font-semibold text-[#1A1A1A]">Free workday terms</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm font-medium text-[#1A1A1A]">
                {FREE_WORKDAY_TERM_BULLETS.map((term) => (
                  <li key={term}>{term}</li>
                ))}
              </ul>
              <p className="mt-2 text-sm text-[#555550]">{FREE_WORKDAY_TERMS_LONG}</p>
            </div>
            <p className="mt-4 text-sm text-[#74726D]">
              Bring your laptop and let our team know you&apos;d like to stay for your free workday.
            </p>
          </FadeIn>
        </div>
      </Section>

      {/* What to Expect */}
      <Section variant="gray">
        <FadeIn>
          <div className="mb-12">
            <h2 className="font-[family-name:var(--font-plus-jakarta)] text-3xl font-semibold md:text-4xl">
              What to expect
            </h2>
            <p className="mt-3 max-w-[560px] text-base text-[#74726D]">
              Three simple steps from scheduling to trying the space for yourself.
            </p>
          </div>
        </FadeIn>
        <StaggerContainer className="grid gap-8 md:grid-cols-3">
          {steps.map((step) => (
            <StaggerItem key={step.title}>
              <div className="flex flex-col gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-[#EAA820]">
                  {step.icon}
                </div>
                <h3 className="font-[family-name:var(--font-plus-jakarta)] text-lg font-semibold">
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#74726D]">
                  {step.description}
                </p>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </Section>

      {/* Tour Form */}
      <Section>
        <div className="grid gap-12 lg:grid-cols-2">
          <FadeIn>
          <div>
            <h2 className="font-[family-name:var(--font-plus-jakarta)] text-2xl font-semibold md:text-3xl">
              Need a custom time?
            </h2>
            <p className="mt-3 text-base text-[#74726D]">
              Use the instant scheduler above for the fastest booking. If you need
              an after-hours visit, a group tour, or want to talk with us first,
              fill out the form and our team will follow up within one business
              day. You can also call us directly at{" "}
              <a
                href="tel:+17023707515"
                className="font-medium text-[#1A1A1A] hover:underline"
              >
                (702) 370-7515
              </a>
              .
            </p>
            <ContactForm
              className="mt-8"
              locations={getContactLocationOptions()}
              defaultLocationId={getDefaultContactLocationId()}
            />
          </div>
          </FadeIn>

          {/* Sidebar info */}
          <FadeIn delay={0.2}>
          <div className="flex flex-col gap-6">
            <Card className="border-[#E6E4DF] bg-[#F2F1ED]">
              <CardContent className="flex flex-col gap-4 p-6">
                <h3 className="font-[family-name:var(--font-plus-jakarta)] text-lg font-semibold">
                  Las Vegas Location
                </h3>
                <ul className="flex flex-col gap-3 text-sm text-[#74726D]">
                  <li className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#EAA820]" />
                    6860 Bermuda Rd, Suite 200, Las Vegas, NV 89119
                  </li>
                  <li className="flex items-center gap-2">
                    <Clock className="h-4 w-4 shrink-0 text-[#EAA820]" />
                    Mon&ndash;Fri, 10 am &ndash; 7 pm
                  </li>
                  <li className="flex items-center gap-2">
                    <Phone className="h-4 w-4 shrink-0 text-[#EAA820]" />
                    <a href="tel:+17023707515" className="hover:text-[#1A1A1A]">
                      (702) 370-7515
                    </a>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <div className="rounded-xl border border-[#E6E4DF] bg-[#F2F1ED] p-6">
              <p className="text-sm leading-relaxed text-[#74726D]">
                <strong className="text-[#1A1A1A]">Free parking</strong>{" "}
                is available on-site. The building is off I-215, away from Strip
                traffic, and just 10 minutes from Harry Reid International Airport.
              </p>
            </div>
          </div>
          </FadeIn>
        </div>
      </Section>

      {/* Verified Google reviews */}
      <Section variant="gray">
        <FadeIn>
          <div className="flex flex-col items-center gap-4 text-center">
            <h2 className="font-[family-name:var(--font-plus-jakarta)] text-3xl font-semibold md:text-4xl">
              What members say
            </h2>
            <p className="max-w-[560px] text-base text-[#74726D]">
              Don&apos;t take our word for it &mdash; read verified reviews from
              real members on Google.
            </p>
            <GoogleReviewsBadge
              rating={lasVegas?.rating}
              reviewCount={lasVegas?.reviewCount}
              href={lasVegas?.externalProfiles?.gbp}
            />
          </div>
        </FadeIn>
      </Section>

      {/* CTA */}
      <CTASection
        heading="Ready to find your workspace?"
        subtitle="Month-to-month memberships, no long-term leases, free parking. Let us show you around."
        primaryLabel="Call (702) 370-7515"
        primaryHref="tel:+17023707515"
        showPhone={false}
        ctaLocation="book_a_tour_bottom"
      />
    </>
  );
}
