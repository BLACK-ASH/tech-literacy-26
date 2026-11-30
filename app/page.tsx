import { prisma } from "@/lib/db";
import { HomeHero } from "@/components/public/home-hero";
import { HomeIntro } from "@/components/public/home-intro";
import { CodeRushSection } from "@/components/public/home-sections/code-rush-section";
import { BugHuntSection } from "@/components/public/home-sections/bug-hunt-section";
import { QuizArenaSection } from "@/components/public/home-sections/quiz-arena-section";
import { KeyboardNinjasSection } from "@/components/public/home-sections/keyboard-ninjas-section";
import { UiBattleSection } from "@/components/public/home-sections/ui-battle-section";
import { LackathonSection } from "@/components/public/home-sections/lackathon-section";
import { CodequestSection } from "@/components/public/home-sections/codequest-section";
import { FunEventsSection } from "@/components/public/home-sections/fun-events-section";
import { HomeSchedule } from "@/components/public/home-schedule";
import { HomeFinalCta } from "@/components/public/home-final-cta";
import { HomeFooter } from "@/components/public/home-footer";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const events = await prisma.event
    .findMany({ where: { published: true }, orderBy: { createdAt: "asc" } })
    .catch(() => []);

  const bySlug = new Map(events.map((event) => [event.slug, event]));

  return (
    <div className="landing-page">
      <HomeHero />
      <HomeIntro />
      {bySlug.has("code-rush") && <CodeRushSection event={bySlug.get("code-rush")!} />}
      {bySlug.has("bug-hunt") && <BugHuntSection event={bySlug.get("bug-hunt")!} />}
      {bySlug.has("tech-quiz-arena") && <QuizArenaSection event={bySlug.get("tech-quiz-arena")!} />}
      {bySlug.has("keyboard-ninjas") && <KeyboardNinjasSection event={bySlug.get("keyboard-ninjas")!} />}
      {bySlug.has("ui-battle") && <UiBattleSection event={bySlug.get("ui-battle")!} />}
      {bySlug.has("lackathon") && <LackathonSection event={bySlug.get("lackathon")!} />}
      {bySlug.has("codequest") && <CodequestSection event={bySlug.get("codequest")!} />}
      <FunEventsSection />
      <HomeSchedule events={events} />
      <HomeFinalCta />
      <HomeFooter />
    </div>
  );
}
