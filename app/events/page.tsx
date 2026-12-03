import { ARCHIVED_EVENTS } from "@/data";
import { EventsIndex } from "@/components/public/events-index";

export default function EventsPage() {
  return <EventsIndex events={ARCHIVED_EVENTS.filter((event) => event.published)} />;
}
