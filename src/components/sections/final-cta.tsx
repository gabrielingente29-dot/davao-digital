import { AlertTriangle, ArrowRight, Clock, Mail, MapPin, MessageCircle, Phone, Send, ShieldCheck } from "lucide-react";
import * as React from "react";

import { GridField, MeshField } from "@/components/art/mesh";
import { LampContainer } from "@/components/fx/lamp";
import { Magnetic } from "@/components/fx/magnetic";
import { Reveal, Section } from "@/components/fx/reveal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/field";
import { brand } from "@/data/site";

const nextSteps = [
  "We reply within one business day (usually much faster).",
  "We build the first version of your site — free.",
  "You review it. If you love it, we launch in 7 days.",
];

/** Where the form posts. Served by the Worker/Pages Function in /functions. */
const ENQUIRY_ENDPOINT = "/api/enquiry";

type EnquiryPayload = {
  name: string;
  business: string;
  email: string;
  reach: string;
  message: string;
};

/**
 * The visible fallback: a real mailto: the visitor can click, pre-filled with
 * what they typed. Used only when /api/enquiry did not accept the lead.
 */
function mailtoFor(lead: EnquiryPayload) {
  const subject = encodeURIComponent(`Free site preview — ${lead.business || lead.name}`);
  const body = encodeURIComponent(
    `Name: ${lead.name}\nBusiness: ${lead.business}\nEmail: ${lead.email}\nFacebook page or phone: ${lead.reach}\n\n${lead.message}`,
  );
  return `mailto:${brand.email}?subject=${subject}&body=${body}`;
}

export function FinalCta() {
  /**
   * `idle` → waiting · `sending` → POST in flight. A successful submit (a real
   * 2xx from /api/enquiry) navigates to /thanks.html, so there is no "sent"
   * state to render here. Any other outcome — a non-OK status or a network
   * failure — renders the error panel below with a pre-filled mailto: link, so
   * the visitor always has a working way to reach us.
   */
  const [status, setStatus] = React.useState<"idle" | "sending">("idle");
  /** Set only when the POST did not succeed: the visitor's mailto: fallback. */
  const [fallbackHref, setFallbackHref] = React.useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const payload = {
      name: String(data.get("name") ?? "").trim(),
      business: String(data.get("business") ?? "").trim(),
      email: String(data.get("email") ?? "").trim(),
      reach: String(data.get("reach") ?? "").trim(),
      message: String(data.get("message") ?? "").trim(),
      // Honeypot — hidden from humans, irresistible to bots.
      company_website: String(data.get("company_website") ?? ""),
    };

    setStatus("sending");
    setFallbackHref(null);

    try {
      const response = await fetch(ENQUIRY_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error(`Enquiry endpoint returned ${response.status}`);
      // Only a real 2xx counts as sent.
      window.location.assign("/thanks.html");
    } catch {
      // The endpoint is not configured, is failing, or the visitor is offline.
      // Never lose the lead — and never pretend it was delivered: show the error
      // with a mailto: the visitor can click themselves.
      setFallbackHref(mailtoFor(payload));
      setStatus("idle");
    }
  };

  return (
    <section id="get-started" className="relative isolate scroll-mt-24">
      <LampContainer>
        <GridField className="opacity-40" />
        <MeshField variant="cta" />

        <div className="relative mx-auto w-full max-w-[1240px] px-5 pb-28 pt-40 sm:px-8 sm:pt-44">
          <div className="flex flex-col items-center text-center">
            <Reveal blur={false} y={12}>
              <Badge variant="accent" size="lg" className="uppercase tracking-[0.16em]">
                <span className="size-1.5 rounded-full bg-teal-brand shadow-[0_0_10px_2px_rgba(23,190,187,0.7)]" />
                Free preview · No obligation
              </Badge>
            </Reveal>
            <Reveal delay={0.08}>
              <h2 className="mt-7 max-w-3xl font-display text-[clamp(2.1rem,5vw,3.6rem)] font-semibold leading-[1.02] tracking-[-0.04em] text-[var(--text-primary)]">
                Let&apos;s get your business online —
                <span className="text-[var(--accent-1)]"> starting today.</span>
              </h2>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-[var(--text-secondary)]">
                Tell us about your business. We&apos;ll build your first website preview free, and
                you decide from there.
              </p>
            </Reveal>
          </div>

          <div className="mt-14 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
            {/* form */}
            <Reveal delay={0.1}>
              <div className="glass hairline relative overflow-hidden rounded-4xl p-7 shadow-[0_60px_140px_-80px_rgba(30,111,217,0.95)] sm:p-9">
                <div className="relative">
                  <h3 className="font-display text-[1.4rem] font-semibold tracking-[-0.025em] text-[var(--text-primary)]">
                    Get your free site preview
                  </h3>
                  <p className="mt-2 text-[14.5px] text-[var(--text-muted)]">
                    Five quick fields. That&apos;s all we need to start.
                  </p>

                  {fallbackHref ? (
                    <div
                      role="alert"
                      className="mt-8 rounded-3xl border border-amber-400/30 bg-amber-400/[0.07] p-6"
                    >
                      <span className="grid size-11 place-items-center rounded-full bg-amber-400/15">
                        <AlertTriangle className="size-5 text-amber-400" />
                      </span>
                      <p className="mt-4 font-display text-[1.15rem] font-semibold text-[var(--text-primary)]">
                        We couldn&apos;t send that automatically.
                      </p>
                      <p className="mt-2 text-[14.5px] leading-relaxed text-[var(--text-secondary)]">
                        Nothing has reached us yet. Send it to us directly — the button below
                        opens your email app with your name, email and message already filled
                        in — or message Davao Digital on Messenger and we&apos;ll pick it up
                        there.
                      </p>
                      <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                        <Button asChild size="default" className="sm:flex-1">
                          <a href={fallbackHref}>
                            <Mail className="size-4" />
                            Email {brand.email}
                          </a>
                        </Button>
                        <Button asChild variant="secondary" size="default" className="sm:flex-1">
                          <a href={brand.messenger} target="_blank" rel="noreferrer noopener">
                            <MessageCircle className="size-4" />
                            Message Davao Digital
                          </a>
                        </Button>
                      </div>
                    </div>
                  ) : null}

                  <form className="relative mt-8 flex flex-col gap-5" onSubmit={handleSubmit}>
                      <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                          <Label htmlFor="name">Your name</Label>
                          <Input id="name" name="name" required placeholder="Juan Dela Cruz" autoComplete="name" />
                        </div>
                        <div>
                          <Label htmlFor="business">Business name</Label>
                          <Input id="business" name="business" required placeholder="Davao Builders Supply" autoComplete="organization" />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="email">Email address</Label>
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          required
                          placeholder="you@yourbusiness.ph"
                          autoComplete="email"
                        />
                        <p className="mt-2 text-[12px] text-[var(--text-muted)]">
                          We send your confirmation here.
                        </p>
                      </div>
                      <div>
                        <Label htmlFor="reach">Facebook page or phone number</Label>
                        <Input
                          id="reach"
                          name="reach"
                          required
                          placeholder="facebook.com/yourpage or 0917 123 4567"
                        />
                      </div>
                      <div>
                        <Label htmlFor="message">What do you need the site to do?</Label>
                        <Textarea
                          id="message"
                          name="message"
                          placeholder="We need more enquiries, our prices listed, and to show up when people search for us in Davao."
                        />
                      </div>
                      {/* Honeypot — off-screen, never focusable, ignored by humans. */}
                      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                        <label htmlFor="company_website">Company website</label>
                        <input
                          id="company_website"
                          name="company_website"
                          type="text"
                          tabIndex={-1}
                          autoComplete="off"
                        />
                      </div>
                      <Magnetic strength={0.14} className="mt-1">
                        <Button
                          type="submit"
                          size="xl"
                          disabled={status === "sending"}
                          className="group w-full disabled:opacity-70 sm:w-auto"
                        >
                          {status === "sending" ? "Sending…" : "Send my details"}
                          <Send className="transition-transform duration-300 group-hover:translate-x-1" />
                        </Button>
                      </Magnetic>
                      <p className="flex items-center gap-2 text-[12.5px] text-[var(--text-muted)]">
                        <ShieldCheck className="size-3.5 text-teal-brand/80" />
                        We never share your details. No spam, no mailing list.
                      </p>
                  </form>
                </div>
              </div>
            </Reveal>

            {/* side panel */}
            <div className="flex flex-col gap-6">
              <Reveal delay={0.16}>
                <div className="hairline rounded-4xl border border-white/[0.07] bg-white/[0.015] p-7 backdrop-blur-xl">
                  <p className="font-display text-[13px] font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)]">
                    Prefer to chat?
                  </p>
                  <div className="mt-5 flex flex-col gap-2.5">
                    <Button asChild variant="secondary" size="lg" block className="justify-between">
                      <a href={brand.messenger} target="_blank" rel="noreferrer noopener">
                        <span className="flex items-center gap-2.5">
                          <MessageCircle className="size-4 text-teal-brand" />
                          Messenger
                        </span>
                        <ArrowRight className="size-4 opacity-50" />
                      </a>
                    </Button>
                    <Button asChild variant="secondary" size="lg" block className="justify-between">
                      <a href={`mailto:${brand.email}`}>
                        <span className="flex items-center gap-2.5">
                          <Mail className="size-4 text-leaf-brand" />
                          Email us
                        </span>
                        <span className="text-[12.5px] text-[var(--text-muted)]">{brand.email}</span>
                      </a>
                    </Button>
                    <Button asChild variant="outline" size="lg" block className="justify-between">
                      <a href={`tel:${brand.phoneHref}`}>
                        <span className="flex items-center gap-2.5">
                          <Phone className="size-4" />
                          Call the studio
                        </span>
                        <span className="text-[12.5px] text-[var(--text-muted)]">{brand.phone}</span>
                      </a>
                    </Button>
                  </div>
                  <p className="mt-5 text-[12.5px] text-[var(--text-muted)]">{brand.hours}</p>
                </div>
              </Reveal>

              <Reveal delay={0.22}>
                <ol className="hairline rounded-4xl border border-[var(--border)] bg-[var(--tint-1)] p-7 backdrop-blur-xl">
                  <p className="font-display text-[13px] font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)]">
                    What happens next
                  </p>
                  <div className="mt-5 flex flex-col gap-4">
                    {nextSteps.map((step, index) => (
                      <li key={step} className="flex items-start gap-3.5">
                        <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border border-[var(--border)] bg-[var(--tint-2)] font-display text-[11px] font-semibold text-[var(--text-muted)]">
                          {index + 1}
                        </span>
                        <span className="text-[14.5px] leading-relaxed text-[var(--text-secondary)]">{step}</span>
                      </li>
                    ))}
                  </div>
                </ol>
              </Reveal>

              {/*
                Where we work. The studio is online-only — no walk-in address and
                no Google Business Profile yet — so there is deliberately no map
                pin here. The map only goes back in once a real address exists.
              */}
              <Reveal delay={0.28}>
                <div className="hairline rounded-4xl border border-[var(--border)] bg-[var(--tint-1)] p-7 backdrop-blur-xl">
                  <p className="font-display text-[13px] font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)]">
                    Where we work
                  </p>
                  <div className="mt-5 flex flex-col gap-3.5 text-[14px] text-[var(--text-secondary)]">
                    <p className="flex items-start gap-2.5">
                      <MapPin className="mt-0.5 size-4 shrink-0 text-leaf-brand/80" />
                      {brand.location}
                    </p>
                    <p className="flex items-start gap-2.5">
                      <Clock className="mt-0.5 size-4 shrink-0 text-teal-brand/80" />
                      {brand.hours}
                    </p>
                  </div>
                  <p className="mt-5 text-[13.5px] leading-relaxed text-[var(--text-muted)]">
                    {brand.meetingNote}
                  </p>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </LampContainer>
    </section>
  );
}
