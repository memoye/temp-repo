import type { CalendarView } from "@/hooks/use-custom-calendar";

export function BlockoutEvent({
  blockout,
  view,
}: {
  blockout: any; //  React.ComponentProps<typeof Event>["event"]["data"];
  view: CalendarView;
}) {
  return <div>Blockout</div>;
}
