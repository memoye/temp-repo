import { Views } from "react-big-calendar";
import { EventStatuses } from "./enum-values";

export const EVENT_STATUS_COLORS = {
  [EventStatuses.Tentative]: "#c7edca",
  [EventStatuses.Confirmed]: "#bee2fa",
  [EventStatuses.Cancelled]: "#f3e7e8",
};

export const VIEW_OPTIONS = [
  { id: Views.DAY, label: "Day" },
  { id: Views.WEEK, label: "Week" },
  { id: Views.MONTH, label: "Month" },
];
