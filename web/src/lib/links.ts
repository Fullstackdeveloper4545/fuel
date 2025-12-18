import { appConfig, AppConfig } from "@/lib/env";

const sanitizePhone = (value: string) => value.replace(/[\s-]/g, "");

const pickConfig = (config?: AppConfig) => config ?? appConfig;

export const getTelHref = (config?: AppConfig) =>
  `tel:${sanitizePhone(pickConfig(config).contact.supportPhoneTel)}`;

export const getWhatsAppHref = (config?: AppConfig) => {
  const cfg = pickConfig(config);
  const phone = sanitizePhone(cfg.contact.whatsappPhoneE164).replace(/^\+/, "");
  const message = encodeURIComponent(cfg.contact.whatsappPrefillMessage);
  return `https://wa.me/${phone}?text=${message}`;
};

export const getWhatsAppAnchorProps = (config?: AppConfig) => ({
  href: getWhatsAppHref(config),
  target: "_blank" as const,
  rel: "noreferrer noopener",
});

export const getTelAnchorProps = (config?: AppConfig) => ({
  href: getTelHref(config),
  // No target to let mobile devices open dialer natively.
});

// Minimal runtime checks (non-production) to ensure helpers stay aligned.
if (process.env.NODE_ENV !== "production") {
  const waHref = getWhatsAppHref();
  const encodedMessage = encodeURIComponent(appConfig.contact.whatsappPrefillMessage);
  if (!waHref.includes(encodedMessage)) {
    console.warn("WhatsApp href is missing encoded message text");
  }
  if (!waHref.startsWith("https://wa.me/")) {
    console.warn("WhatsApp href should start with https://wa.me/");
  }
  const telHref = getTelHref();
  if (!telHref.startsWith("tel:")) {
    console.warn("Telephone href should start with tel:");
  }
}
