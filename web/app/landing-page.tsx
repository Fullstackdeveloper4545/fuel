"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AppConfig } from "@/lib/env";
import { emitEvent } from "@/lib/events";
import { getTelAnchorProps, getWhatsAppAnchorProps } from "@/lib/links";

type Props = {
  config: AppConfig;
  serviceAreas: string[];
  faqList: { question: string; answer: string }[];
};

export default function LandingPage({ config, serviceAreas, faqList }: Props) {
  const tel = getTelAnchorProps(config);
  const whatsapp = getWhatsAppAnchorProps(config);
  const [locStatus, setLocStatus] = useState<string | null>(null);
  const heroImg = config.assets.heroImageUrl;
  const logoImg = config.assets.logoUrl;
  const nextSectionRef = useRef<HTMLDivElement | null>(null);
  const heroVideoSrc = encodeURI("/0_Car_Fuel_1920x1080 (1).mp4");
  const phoneDisplay = useMemo(() => config.contact.supportPhoneDisplay.trim(), [config.contact.supportPhoneDisplay]);
  const [hydratedPhone, setHydratedPhone] = useState<string | null>(null);

  useEffect(() => {
    setHydratedPhone(phoneDisplay);
  }, [phoneDisplay]);

  const mapsBaseUrl = useMemo(
    () =>
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        config.features.mapsQuery || "fuel station"
      )}`,
    [config.features.mapsQuery]
  );

  const openMapsSearch = (url: string) => {
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleMapsClick = () => {
    void emitEvent({ type: "maps_click", meta: { via: "button" } }, config);
    openMapsSearch(mapsBaseUrl);
  };

  const handleUseLocation = () => {
    if (!config.features.enableGeolocation) {
      return handleMapsClick();
    }

    if (!("geolocation" in navigator)) {
      setLocStatus("Geolocation not supported on this device. Opening maps search.");
      return handleMapsClick();
    }

    setLocStatus("Getting your location...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const query = `${config.features.mapsQuery || "fuel station"} ${latitude},${longitude}`;
        const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
        void emitEvent({ type: "maps_click", meta: { via: "geolocation", latitude, longitude } }, config);
        setLocStatus("Opening nearby results in Maps.");
        openMapsSearch(url);
      },
      () => {
        setLocStatus("Location permission denied. Showing general results.");
        void emitEvent({ type: "maps_click_denied" }, config);
        handleMapsClick();
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleScrollNext = () => {
    const el = nextSectionRef.current;
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <main className="min-h-screen text-[var(--color-text)]">
      <section className="relative isolate overflow-hidden">
        <video
          className="h-[80vh] w-full object-cover"
          src={heroVideoSrc}
          autoPlay
          muted
          loop
          playsInline
          aria-label={`${config.site.name} hero video`}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-[var(--color-background)]" />
        <div className="absolute inset-0 flex items-center px-6">
          <div className="mx-auto flex max-w-5xl flex-col gap-6">
            <p
              className="text-sm uppercase tracking-[0.3em]"
              style={{ color: "color-mix(in srgb, var(--color-primary) 70%, var(--color-text))" }}
            >
              On-site assistance
            </p>
            <h1 className="text-4xl font-semibold leading-tight sm:text-5xl lg:text-6xl">{config.site.tagline}</h1>
            <div className="flex flex-wrap gap-3">
              <a
                {...tel}
                onClick={() => void emitEvent({ type: "cta_click", meta: { target: "tel" } }, config)}
                className="rounded-full px-5 py-3 text-base font-semibold text-white shadow-lg transition"
                style={{
                  background: "linear-gradient(90deg, var(--color-primary), var(--color-accent))",
                  boxShadow: "0 10px 30px color-mix(in srgb, var(--color-primary) 35%, transparent)",
                }}
              >
                Call Now
              </a>
              <a
                {...whatsapp}
                onClick={() => void emitEvent({ type: "cta_click", meta: { target: "whatsapp" } }, config)}
                className="rounded-full border border-white/10 px-5 py-3 text-base font-semibold text-slate-100 transition hover:border-[color-mix(in_srgb,var(--color-primary)_60%,transparent)] hover:text-[var(--color-text)]"
              >
                WhatsApp
              </a>
            </div>
          </div>
        </div>
        <button
          onClick={handleScrollNext}
          className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 rounded-full border border-white/20 bg-black/30 px-4 py-2 text-sm font-semibold text-white shadow-lg backdrop-blur transition hover:border-white/40 hover:shadow-[0_10px_30px_rgba(0,0,0,0.35)]"
        >
          Scroll
          <span className="ml-2 inline-block animate-bounce text-lg" aria-hidden="true">
            ↓
          </span>
        </button>
      </section>

      <div ref={nextSectionRef} className="mx-auto flex max-w-6xl flex-col gap-16 px-6 pb-28 pt-14 md:pb-16">
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {logoImg ? (
              <img
                src={logoImg}
                alt={`${config.site.name} logo`}
                className="h-11 w-11 rounded-2xl border border-white/10 object-cover"
              />
            ) : (
              <div
                className="h-11 w-11 rounded-2xl"
                style={{
                  background: "linear-gradient(135deg, var(--color-primary), var(--color-accent))",
                  boxShadow: "0 10px 30px color-mix(in srgb, var(--color-primary) 45%, transparent)",
                }}
              />
            )}
            <div>
              <p
                className="text-sm uppercase tracking-[0.25em]"
                style={{ color: "color-mix(in srgb, var(--color-primary) 70%, var(--color-text))" }}
              >
                {config.site.name}
              </p>
              <h1 className="text-xl font-semibold">{config.site.tagline}</h1>
            </div>
          </div>
          <div className="hidden items-center gap-3 sm:flex">
            <a
              {...tel}
              onClick={() => void emitEvent({ type: "cta_click", meta: { target: "tel" } }, config)}
              className="rounded-full border border-white/10 px-5 py-2.5 text-base font-semibold transition hover:-translate-y-0.5 hover:border-[color-mix(in_srgb,var(--color-primary)_60%,transparent)] hover:shadow-[0_15px_30px_color-mix(in_srgb,var(--color-primary)_30%,transparent)]"
            >
              Call Now
            </a>
            <a
              {...whatsapp}
              onClick={() => void emitEvent({ type: "cta_click", meta: { target: "whatsapp" } }, config)}
              className="rounded-full bg-[var(--color-primary)] px-5 py-2.5 text-base font-semibold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-[color-mix(in_srgb,var(--color-primary)_85%,var(--color-accent))] hover:shadow-[0_18px_32px_color-mix(in_srgb,var(--color-primary)_35%,transparent)]"
            >
              WhatsApp
            </a>
          </div>
        </header>

        <section className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="space-y-6">
            <p
              className="text-sm uppercase tracking-[0.3em]"
              style={{ color: "color-mix(in srgb, var(--color-primary) 70%, var(--color-text))" }}
            >
              We come to you
            </p>
            <h2 className="text-4xl font-semibold leading-tight sm:text-5xl">
              {config.site.name}: fast, reliable help when you need it.
            </h2>
            <p className="text-lg text-slate-300">{config.site.tagline}</p>
            <div className="flex flex-wrap gap-3">
              <a
                {...tel}
                onClick={() => void emitEvent({ type: "cta_click", meta: { target: "tel" } }, config)}
                className="rounded-full px-6 py-3 text-lg font-semibold text-white shadow-lg transition hover:-translate-y-0.5 hover:shadow-[0_18px_32px_color-mix(in_srgb,var(--color-primary)_35%,transparent)]"
                style={{
                  background: "linear-gradient(90deg, var(--color-primary), var(--color-accent))",
                  boxShadow: "0 10px 30px color-mix(in srgb, var(--color-primary) 35%, transparent)",
                }}
              >
                Call Now
              </a>
              <a
                {...whatsapp}
                onClick={() => void emitEvent({ type: "cta_click", meta: { target: "whatsapp" } }, config)}
                className="rounded-full border border-white/10 px-6 py-3 text-lg font-semibold text-slate-100 transition hover:-translate-y-0.5 hover:border-[color-mix(in_srgb,var(--color-primary)_60%,transparent)] hover:text-[var(--color-text)] hover:shadow-[0_15px_28px_rgba(0,0,0,0.35)]"
              >
                WhatsApp
              </a>
            </div>
            <div className="flex flex-wrap gap-3 text-base text-slate-200">
              <span className="chip text-base font-semibold text-white" suppressHydrationWarning>
                Call: {hydratedPhone ?? ""}
              </span>
              <span className="chip">Service hours: {config.operations.serviceHours}</span>
            </div>
          </div>

          <div className="relative isolate overflow-hidden rounded-3xl">{heroImg ? <img src={heroImg} alt="Service hero" className="relative h-full w-full object-cover" /> : null}</div>
        </section>

        {config.features.enableMaps && (
          <section className="space-y-4 rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Find nearby</p>
                <h3 className="text-xl font-semibold">Fuel stations around you</h3>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={handleMapsClick}
                  className="rounded-full bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white shadow-lg transition hover:bg-[color-mix(in_srgb,var(--color-primary)_85%,var(--color-accent))]"
                >
                  Find Nearby Fuel Stations
                </button>
                {config.features.enableGeolocation && (
                  <button
                    onClick={handleUseLocation}
                    className="rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-white transition hover:border-[color-mix(in_srgb,var(--color-primary)_60%,transparent)]"
                  >
                    Use my location
                  </button>
                )}
              </div>
            </div>
            {locStatus && <p className="text-sm text-slate-300">{locStatus}</p>}
          </section>
        )}

        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-slate-400">How it works</p>
              <h3 className="text-2xl font-semibold">Simple steps from ping to done</h3>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                title: "Reach out",
                desc: "Tap Call or WhatsApp with your details.",
              },
              {
                title: "We confirm",
                desc: "Share your location and we dispatch the right team.",
              },
              {
                title: "Get serviced",
                desc: "Arrivals are prompt, updates are proactive until done.",
              },
            ].map((card) => (
              <div
                key={card.title}
                className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-lg shadow-black/10 backdrop-blur transition hover:-translate-y-1 hover:border-[color-mix(in_srgb,var(--color-primary)_30%,transparent)] hover:shadow-[0_20px_35px_rgba(0,0,0,0.35)]"
              >
                <h4 className="text-lg font-semibold text-white">{card.title}</h4>
                <p className="mt-2 text-sm text-slate-300">{card.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Services & coverage</p>
              <h3 className="text-2xl font-semibold">Available where you are</h3>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            {(serviceAreas.length ? serviceAreas : ["Share your area on WhatsApp to confirm coverage."]).map(
              (area) => (
                <span key={area} className="chip">
                  {area}
                </span>
              )
            )}
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-5 text-center text-lg font-semibold text-white shadow-lg shadow-black/10 transition hover:-translate-y-1 hover:border-[color-mix(in_srgb,var(--color-primary)_30%,transparent)] hover:shadow-[0_20px_35px_rgba(0,0,0,0.35)]">
            Direct line:{" "}
            <span className="text-2xl" suppressHydrationWarning>
              {hydratedPhone ?? ""}
            </span>
          </div>
        </section>

        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Why trust us</p>
              <h3 className="text-2xl font-semibold">Reliability built-in</h3>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { label: "Fast response", detail: "We prioritize urgent requests in your area." },
              { label: "Verified", detail: "Team vetted and monitored for quality." },
              { label: config.operations.serviceHours || "24/7", detail: "Support aligned to your schedule." },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur transition hover:-translate-y-1 hover:border-[color-mix(in_srgb,var(--color-primary)_30%,transparent)] hover:shadow-[0_20px_35px_rgba(0,0,0,0.35)]"
              >
                <p className="text-lg font-semibold text-white">{item.label}</p>
                <p className="mt-2 text-sm text-slate-300">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>

        <footer className="flex flex-col gap-3 border-t border-white/5 pt-6 text-sm text-slate-300 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-semibold text-white">{config.site.name}</p>
            <p>{config.site.tagline}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a {...tel} className="chip">
              Call: {config.contact.supportPhoneDisplay}
            </a>
            <a {...whatsapp} className="chip">
              WhatsApp: {config.contact.whatsappPhoneE164}
            </a>
          </div>
        </footer>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-white/10 bg-[color-mix(in_srgb,var(--color-background)_90%,#04050a)]/90 px-4 py-3 backdrop-blur md:hidden">
        <div className="mx-auto flex max-w-3xl items-center gap-3">
          <a
            {...tel}
            onClick={() => void emitEvent({ type: "cta_click", meta: { target: "tel" } }, config)}
            className="flex-1 rounded-full bg-[var(--color-primary)] px-4 py-3 text-center text-base font-semibold text-white shadow-lg"
          >
            Call Now
          </a>
          <a
            {...whatsapp}
            onClick={() => void emitEvent({ type: "cta_click", meta: { target: "whatsapp" } }, config)}
            className="flex-1 rounded-full border border-white/10 px-4 py-3 text-center text-base font-semibold text-white"
          >
            WhatsApp
          </a>
        </div>
      </div>
    </main>
  );
}
