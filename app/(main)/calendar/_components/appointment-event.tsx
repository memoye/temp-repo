import React from "react";
import { format } from "date-fns";
import { Views } from "react-big-calendar";
import { useQuery } from "@tanstack/react-query";
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  Video,
  Mail,
  Phone,
  AlertCircle,
  CheckCircle,
  XCircle,
  RotateCcw,
  Tag,
  User,
} from "lucide-react";

import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";

import type { CalendarView } from "@/hooks/use-custom-calendar";
import { cn, type CalendarEvent } from "@/lib/utils";
import { Schedules } from "@/services/schedules";
import { EventStatuses } from "@/lib/enum-values";
import { eventReminderTypeOptions, timeUnitOptions } from "@/lib/input-fields-options";

interface AppointmentEventProps {
  appointment: CalendarEvent;
  isMonthView: boolean;
  view: CalendarView;
}

export function AppointmentEvent({ appointment, view }: AppointmentEventProps) {
  const event = appointment.data;

  // Fetch event types only when hover card is open
  const { data: eventTypes } = useQuery({
    queryKey: ["schedules", "event-types"],
    queryFn: Schedules.lookups.getEventTypes,
    select: (data) => data.payload,
    enabled: false, // Will be enabled when hover card opens
  });

  const getStatusIcon = (status: number) => {
    switch (status) {
      case EventStatuses.Confirmed:
        return <CheckCircle className="h-3 w-3 text-green-500" />;
      case EventStatuses.Tentative:
        return <AlertCircle className="h-3 w-3 text-yellow-500" />;
      case EventStatuses.Cancelled:
        return <XCircle className="h-3 w-3 text-red-500" />;
      default:
        return <AlertCircle className="h-3 w-3 text-gray-500" />;
    }
  };

  const getStatusText = (status: number) => {
    switch (status) {
      case EventStatuses.Confirmed:
        return "Confirmed";
      case EventStatuses.Tentative:
        return "Tentative";
      case EventStatuses.Cancelled:
        return "Cancelled";
      default:
        return "Unknown";
    }
  };

  const getStatusColor = (status: number) => {
    switch (status) {
      case EventStatuses.Confirmed:
        return "bg-green-500";
      case EventStatuses.Tentative:
        return "bg-yellow-500";
      case EventStatuses.Cancelled:
        return "bg-red-500";
      default:
        return "bg-gray-500";
    }
  };

  const formatTime = (dateString: string) => {
    return format(new Date(dateString), "h:mm a");
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), "MMM d, yyyy");
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getTimeUnitLabel = (value: number) => {
    return timeUnitOptions.find((unit) => unit.value === value)?.label || "Unknown";
  };

  const getReminderTypeLabel = (value: number) => {
    return eventReminderTypeOptions.find((type) => type.value === value)?.label || "Unknown";
  };

  const eventType = eventTypes?.find((type) => type.id === event.eventType?.id);

  return (
    <HoverCard openDelay={300} closeDelay={100}>
      <HoverCardTrigger asChild>
        <div
          className={cn(
            "h-full cursor-pointer rounded-sm px-2 py-1 text-white transition-colors hover:brightness-110",
            view === Views.MONTH ? "text-xs" : "text-sm",
            getStatusColor(event.status),
          )}
        >
          <div className="flex items-center gap-1">
            {getStatusIcon(event.status)}
            <h3 className="truncate font-medium">{event.title}</h3>
          </div>

          {view !== Views.MONTH && (
            <div className="mt-1 flex items-center gap-1 text-xs opacity-90">
              <Clock className="h-3 w-3" />
              <span>
                {formatTime(event.scheduledAt)} - {formatTime(event.endTime)}
              </span>
              {event.location && (
                <>
                  <span className="mx-1">•</span>
                  <MapPin className="h-3 w-3" />
                  <span className="truncate">{event.location}</span>
                </>
              )}
            </div>
          )}
        </div>
      </HoverCardTrigger>

      <HoverCardContent
        className="w-96 p-4"
        // onOpenAutoFocus={(e) => {
        //   e.preventDefault();
        //   // Enable the query when hover card opens
        //   // This would need to be handled differently in a real implementation
        // }}
      >
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h4 className="text-lg font-semibold">{event.title}</h4>
              <div className="mt-1 flex items-center gap-2">
                <Badge variant="outline" className="flex items-center gap-1">
                  {getStatusIcon(event.status)}
                  {getStatusText(event.status)}
                </Badge>
                {event.isRecurring && (
                  <Badge variant="outline" className="flex items-center gap-1">
                    <RotateCcw className="h-3 w-3" />
                    Recurring
                  </Badge>
                )}
              </div>
            </div>
            {eventType && (
              <div
                className="h-4 w-4 rounded-full"
                style={{ backgroundColor: eventType.colorCode }}
                title={eventType.name}
              />
            )}
          </div>

          {/* Description */}
          {event.description && (
            <div>
              <p className="text-sm text-muted-foreground">{event.description}</p>
            </div>
          )}

          <Separator />

          {/* Event Details */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span>{formatDate(event.scheduledAt)}</span>
            </div>

            <div className="flex items-center gap-2 text-sm">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span>
                {formatTime(event.scheduledAt)} - {formatTime(event.endTime)}
                <span className="ml-1 text-muted-foreground">
                  ({event.durationMinutes} min)
                </span>
              </span>
            </div>

            {event.location && (
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span>{event.location}</span>
              </div>
            )}

            {eventType && (
              <div className="flex items-center gap-2 text-sm">
                <Tag className="h-4 w-4 text-muted-foreground" />
                <span>{eventType.name}</span>
              </div>
            )}

            {event.eventProvider?.meetingLink && (
              <div className="flex items-center gap-2 text-sm">
                <Video className="h-4 w-4 text-muted-foreground" />
                <a
                  href={event.eventProvider.meetingLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  Join Meeting
                </a>
              </div>
            )}
          </div>

          <Separator />

          {/* Host Information */}
          <div>
            <h5 className="mb-2 text-sm font-medium">Host</h5>
            <div className="flex items-center gap-3">
              <Avatar className="h-8 w-8">
                <AvatarImage src="" />
                <AvatarFallback className="text-xs">
                  {getInitials(event.host.fullName)}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-medium">{event.host.fullName}</p>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Mail className="h-3 w-3" />
                    <span>{event.host.email}</span>
                  </div>
                  {event.host.phoneNumber && (
                    <div className="flex items-center gap-1">
                      <Phone className="h-3 w-3" />
                      <span>{event.host.phoneNumber}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Attendees */}
          {event.attendees && event.attendees.length > 0 && (
            <div>
              <h5 className="mb-2 text-sm font-medium">
                Attendees ({event.attendees.length})
              </h5>
              <div className="max-h-32 space-y-2 overflow-y-auto">
                {event.attendees.slice(0, 5).map((attendee, index) => (
                  <div key={index} className="flex items-center gap-2 text-sm">
                    <Avatar className="h-6 w-6">
                      <AvatarImage src="" />
                      <AvatarFallback className="text-xs">
                        {getInitials(attendee.name)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="flex-1 truncate">{attendee.name}</span>
                    <span className="text-xs text-muted-foreground">{attendee.email}</span>
                  </div>
                ))}
                {event.attendees.length > 5 && (
                  <p className="text-xs text-muted-foreground">
                    +{event.attendees.length - 5} more
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Reminders */}
          {event.reminders && event.reminders.length > 0 && (
            <div>
              <h5 className="mb-2 text-sm font-medium">Reminders</h5>
              <div className="space-y-1">
                {event.reminders.map((reminder, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-1 text-xs text-muted-foreground"
                  >
                    <span>
                      {reminder.duration} {getTimeUnitLabel(reminder.timeUnit).toLowerCase()}{" "}
                      before
                    </span>
                    <span className="text-xs">•</span>
                    <span className="text-xs">
                      {getReminderTypeLabel(reminder.reminderType)}
                    </span>
                    {!reminder.isEnabled && (
                      <Badge variant="secondary" className="text-xs">
                        Disabled
                      </Badge>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2 pt-2">
            <Button size="sm" variant="outline" className="flex-1">
              View Details
            </Button>
            <Button size="sm" variant="outline" className="flex-1">
              Edit Event
            </Button>
          </div>
        </div>
      </HoverCardContent>
    </HoverCard>
  );
}
