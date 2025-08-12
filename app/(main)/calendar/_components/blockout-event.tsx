import type { CalendarView } from "@/hooks/use-custom-calendar";
import { devLog } from "@/lib/utils";

export function BlockoutEvent({
  blockout,
  view,
}: {
  blockout: any; //  React.ComponentProps<typeof Event>["event"]["data"];
  view: CalendarView;
}) {
  devLog(blockout, view);
  return <div>Blockout</div>;
}
