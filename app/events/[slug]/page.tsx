import { notFound } from "next/navigation";
import { BugHuntDetail } from "@/components/event-details/bug-hunt-detail";
import { CodequestDetail } from "@/components/event-details/codequest-detail";
import { CodeRushDetail } from "@/components/event-details/code-rush-detail";
import { EventDetailFallback } from "@/components/event-details/event-detail-fallback";
import { KeyboardNinjasDetail } from "@/components/event-details/keyboard-ninjas-detail";
import { LackathonDetail } from "@/components/event-details/lackathon-detail";
import { QuizArenaDetail } from "@/components/event-details/quiz-arena-detail";
import { UiBattleDetail } from "@/components/event-details/ui-battle-detail";
import { getEventDetailData, getEventSlugs } from "@/lib/event-page-data";

export const dynamicParams = false;

export function generateStaticParams() {
  return getEventSlugs();
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = getEventDetailData(slug);
  if (!data) notFound();

  switch (slug) {
    case "code-rush":
      return <CodeRushDetail data={data} />;
    case "bug-hunt":
      return <BugHuntDetail data={data} />;
    case "tech-quiz-arena":
      return <QuizArenaDetail data={data} />;
    case "keyboard-ninjas":
      return <KeyboardNinjasDetail data={data} />;
    case "ui-battle":
      return <UiBattleDetail data={data} />;
    case "lackathon":
      return <LackathonDetail data={data} />;
    case "codequest":
      return <CodequestDetail data={data} />;
    default:
      return <EventDetailFallback data={data} />;
  }
}
