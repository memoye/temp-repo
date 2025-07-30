import { useQuery } from "@tanstack/react-query";
import { Schedules } from "@/services/schedules";
import { transformCalendarEvent } from "@/lib/utils";

export function useCalendarEvents(tab: "firm" | "personal") {
  const eventsQuery = useQuery({
    queryKey: ["schedules", "events", tab],
    queryFn:
      tab === "personal" ? Schedules.events.getUserEvents : Schedules.events.getFirmEvents,
    select: (data) => data.payload.map(transformCalendarEvent),
    staleTime: 30 * 1000,
  });

  return {
    events: eventsQuery.data || [],
    ...eventsQuery,
  };
}
