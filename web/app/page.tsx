import LandingPage from "./landing-page";
import { appConfig } from "@/lib/env";

const defaultFaq = [
  {
    question: "How quickly can you respond?",
    answer: "We prioritize urgent requests and aim to confirm your slot immediately upon contact.",
  },
  {
    question: "Do you operate in my area?",
    answer: "Check the service areas listed below or ask on WhatsApp for the fastest response.",
  },
  {
    question: "How do I book?",
    answer: "Use the Call or WhatsApp buttons to share your details and preferred time.",
  },
];

const buildFaq = () => {
  if (Array.isArray(appConfig.faq)) {
    return appConfig.faq
      .filter((item: any) => item && item.question && item.answer)
      .map((item: any) => ({ question: String(item.question), answer: String(item.answer) }));
  }
  return defaultFaq;
};

export default function Page() {
  const serviceAreas = appConfig.operations.serviceAreas
    .split(",")
    .map((area) => area.trim())
    .filter(Boolean);

  return <LandingPage config={appConfig} serviceAreas={serviceAreas} faqList={buildFaq()} />;
}
