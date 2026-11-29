import { prisma } from "@/lib/db";
import { HomeHero } from "@/components/public/home-hero";
import { HomeIntro } from "@/components/public/home-intro";
import { HomeFeatured } from "@/components/public/home-featured";
import { HomeEventGrid } from "@/components/public/home-event-grid";
import { HomeSchedule } from "@/components/public/home-schedule";
import { HomeFinalCta } from "@/components/public/home-final-cta";
import { HomeFooter } from "@/components/public/home-footer";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const events = await prisma.event
    .findMany({ where: { published: true }, orderBy: { createdAt: "asc" } })
    .catch(() => []);

  return (
    <main className="landing-page">
      <HomeHero />
      <HomeIntro />
      <HomeFeatured events={events} />
      <HomeEventGrid events={events} />
      <HomeSchedule events={events} />
      <HomeFinalCta />
      <HomeFooter />
    </main>
  );
}
