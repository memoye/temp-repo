"use client";

import {
  Calendar,
  FileText,
  MapPin,
  Folder,
  Scale,
  Briefcase,
  Clock,
  XCircle,
  CheckCircle,
  Users,
  UserIcon,
  MailIcon,
  PhoneIcon,
} from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Case } from "@/types/cases";
import { getInitials, noop } from "@/lib/utils";
import { CaseStatus } from "../case-status";
import { Fragment } from "react";
import { useCountdown } from "@/hooks/use-countdown";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { format } from "date-fns";
import { Tooltip } from "@/components/ui/tooltip";
import { Copiable } from "@/components/ui/copiable";

interface OverviewSectionProps {
  caseData: Case;
  isLoading?: boolean;
}

export function CaseOverview({ caseData, isLoading }: OverviewSectionProps) {
  return (
    <div className="flex flex-col gap-8 pb-6 lg:flex-row lg:items-start">
      <Card className="flex-1">
        <CardHeader className="border-b bg-muted/20 px-6 py-5">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            {isLoading ? (
              <DetailSectionSkeleton resolveTitle="Case Reference Number (CRN)" />
            ) : (
              <div className="flex flex-col space-y-2">
                <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  Case Reference Number
                </h3>
                <div className="flex items-center gap-3">
                  <Copiable
                    copyText={caseData.id}
                    className="text-lg font-semibold text-foreground"
                  >
                    {caseData?.id ? `#${caseData?.id}` : "--"}
                  </Copiable>
                </div>
              </div>
            )}

            {isLoading ? (
              <DetailSectionSkeleton resolveTitle="Case Status" />
            ) : (
              <div className="flex flex-col items-start space-y-2 md:items-end">
                <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  Status
                </h3>
                <CaseStatus className="h-7 text-sm" status={caseData?.status} />
              </div>
            )}
          </div>
        </CardHeader>

        <CardContent className="p-6">
          {/* Main Information Grid */}
          <div className="space-y-8">
            {/* Row 1: Basic Info */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {isLoading ? (
                <>
                  <DetailSectionSkeleton resolveTitle="Case Title" />
                  <DetailSectionSkeleton resolveTitle="Client" />
                  <DetailSectionSkeleton resolveTitle="Start Date" />
                </>
              ) : (
                <>
                  <div className="space-y-2">
                    <h4 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                      Case Title
                    </h4>
                    <p className="text-sm leading-relaxed font-medium text-foreground">
                      {caseData?.title}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                      Client
                    </h4>
                    <p className="text-sm font-medium text-foreground">
                      {caseData?.client?.name ?? "--"}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                      Start Date
                    </h4>
                    <p className="text-sm font-medium text-foreground">
                      {caseData?.openDate ? format(caseData.openDate, "PP") : "--"}
                    </p>
                  </div>
                </>
              )}
            </div>

            <Separator />

            {/* Row 2: Legal Info */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {isLoading ? (
                <>
                  <DetailSectionSkeleton resolveTitle="Responsible Solicitor" />
                  <DetailSectionSkeleton resolveTitle="Court" />
                  <DetailSectionSkeleton resolveTitle="Next Court Sitting" />
                </>
              ) : (
                <>
                  <div className="space-y-2">
                    <h4 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                      Responsible Solicitor
                    </h4>
                    <Badge variant={"outline"} className="text-sm">
                      {caseData?.assignedTo}
                    </Badge>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                      Court
                    </h4>
                    <p className="text-sm font-medium text-foreground">
                      {caseData?.court?.name}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                      Next Court Sitting
                    </h4>
                    <p className="text-sm font-medium text-foreground">
                      {caseData?.nextCourtDate ? format(caseData.nextCourtDate, "PP") : "--"}
                    </p>
                  </div>
                </>
              )}
            </div>

            <Separator />

            {/* Row 3: Additional Info */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {isLoading ? (
                <>
                  <DetailSectionSkeleton resolveTitle="Originating Solicitor" />
                  <DetailSectionSkeleton resolveTitle="Location" />
                  <DetailSectionSkeleton resolveTitle="End Date" />
                </>
              ) : (
                <>
                  <div className="space-y-2">
                    <h4 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                      Originating Solicitor
                    </h4>
                    <Badge className="text-sm">{caseData?.originatingLawyer?.name}</Badge>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                      Location
                    </h4>
                    <p className="text-sm font-medium text-foreground">
                      {caseData?.state?.name}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                      End Date
                    </h4>
                    <p className="text-sm font-medium text-foreground">
                      {caseData?.closedDate ? format(caseData.closedDate, "PP") : "--"}
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>
        </CardContent>

        {/* Description Section */}
        <CardFooter className="border-t bg-muted/10 p-6">
          <div className="w-full space-y-3">
            <h4 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Case Description
            </h4>
            {isLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-4 w-3/5" />
              </div>
            ) : (
              <div className="text-sm leading-relaxed text-muted-foreground">
                {/* <RichTextDisplay content={caseData?.description} /> */}
                {caseData?.description}
              </div>
            )}
          </div>
        </CardFooter>
      </Card>

      {/* Related Contacts Card */}
      <Card className="w-full max-w-md rounded-sm lg:sticky lg:top-6">
        <CardHeader className="border-b bg-muted/20 px-6 py-5">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-semibold">Related Contacts</CardTitle>
            {/* <FormDialog
              title="Add Related Contact(s)"
              triggerIcon={<PlusIcon className="h-4 w-4" />}
              triggerLabel="Add"
            >
              {({ closeDialog }) => (
                <div className="p-4">
                  Todo: Implement Add Related Contacts{" "}
                  <button onClick={closeDialog} className="text-primary underline">
                    close
                  </button>
                </div>
              )}
            </FormDialog> */}
          </div>
        </CardHeader>

        <CardContent className="p-6">
          {isLoading ? (
            <div className="space-y-6">
              <div className="grid gap-4">
                <DetailSectionSkeleton resolveTitle="Name" />
                <DetailSectionSkeleton resolveTitle="Relationship" />
                <DetailSectionSkeleton resolveTitle="Email Address" />
                <DetailSectionSkeleton resolveTitle="Phone Number" />
              </div>
            </div>
          ) : !caseData?.relatedContacts.length ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <div className="mb-3 rounded-full bg-muted p-3">
                <Users className="h-6 w-6 text-muted-foreground" />
              </div>
              <p className="text-sm text-muted-foreground">No related contacts found</p>
            </div>
          ) : (
            <div className="space-y-6">
              {caseData?.relatedContacts.map((relatedContact, idx, arr) => (
                <Fragment key={relatedContact.contactId + idx}>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                        <span className="text-xs font-medium text-primary">
                          {relatedContact?.name?.charAt(0)?.toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          {relatedContact?.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {relatedContact?.relationship}
                        </p>
                      </div>
                    </div>

                    <div className="ml-11 space-y-2">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <MailIcon className="h-3 w-3" />
                        <span className="break-all">{relatedContact?.email}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <PhoneIcon className="h-3 w-3" />
                        <span>{relatedContact?.phoneNumber}</span>
                      </div>
                    </div>
                  </div>
                  {idx !== arr.length - 1 && <Separator className="my-6" />}
                </Fragment>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function DetailSectionSkeleton({ resolveTitle = "" }: { resolveTitle?: string }) {
  const { isActive } = useCountdown(1, noop, true);

  return (
    <div className="space-y-4 py-2">
      {isActive ? (
        <Skeleton className="h-4 w-[100px]" />
      ) : (
        <h3 className="text-sm text-nowrap text-secondary">
          {resolveTitle || <Skeleton className="h-4 w-[90px]" />}
        </h3>
      )}
      <Skeleton className="h-4 w-[150px]" />
    </div>
  );
}
