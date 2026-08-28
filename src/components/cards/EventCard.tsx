import { Link } from "react-router-dom";
import { Calendar, MapPin } from "lucide-react";
import { EntityCard } from "@/components/cards/EntityCard";

export interface EventCardData {
  id: string;
  title: string;
  startsAt?: string | null;
  starts_at?: string | null;
  venue?: string | null;
  organizer?: string | null;
  category?: string | null;
  registrationStatus?: string | null;
}

export function EventCard({ event }: { event: EventCardData }) {
  const startsAt = event.startsAt ?? event.starts_at;
  return (
    <Link to={`/campus/events/${event.id}`} className="block h-full">
      <EntityCard className="flex h-full flex-col gap-3 hover:border-primary">
        <div>
          <span className="text-xs text-muted-foreground">{event.category ?? "Campus event"}</span>
          <h3 className="mt-1 text-sm font-semibold">{event.title}</h3>
        </div>
        <div className="flex flex-col gap-1 text-xs text-muted-foreground">
          {startsAt && <span className="inline-flex items-center gap-1"><Calendar size={12} />{new Date(startsAt).toLocaleString()}</span>}
          {event.venue && <span className="inline-flex items-center gap-1"><MapPin size={12} />{event.venue}</span>}
        </div>
      </EntityCard>
    </Link>
  );
}
