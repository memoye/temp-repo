import { useQuery } from "@tanstack/react-query";
import { Schedules } from "@/services/schedules";
import { transformCalendarEvent } from "@/lib/utils";

export function useUserEvents() {
  const userEventsQuery = useQuery({
    queryKey: ["events", "user"],
    queryFn: Schedules.events.getUserEvents,
    select: (data) => data.payload.map(transformCalendarEvent),
    staleTime: 30 * 1000,
  });

  return {
    userEvents: userEventsQuery.data || [],
    ...userEventsQuery,
  };
}
