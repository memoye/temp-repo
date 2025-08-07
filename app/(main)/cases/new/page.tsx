"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { caseFormStepsSchema } from "@/schemas/cases-schema";
import { isEqual } from "@/lib/utils";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
// import { InfoIcon } from "lucide-react";
import { PageWrapper } from "@/app/_components/page-wrapper";
import { BackButton } from "@/app/_components/back-button";
import { PageHeader } from "@/app/_components/page-header";
import { DesktopStepNavigation } from "../_components/case-form/desktop-step-nav";
import { MobileStepNavigation } from "../_components/case-form/mobile-step-nav";
// import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import type { CaseFormStepsValues } from "@/types/cases";
import { newCaseSteps } from "@/config/new-case-steps";
import { CasesManager } from "@/services/case-manager";

const PERSISTENCE_KEY = "draft-case-form";

const defaultUser = {
  name: "",
  email: "",
  phoneNumber: "",
  dialCode: "",
  contactId: "",
  relationship: "",
  contactType: 1,
};

const initialValues: CaseFormStepsValues = {
  generalInfo: {
    client: defaultUser,
    courtId: 0,
    description: "",
    documentFolder: {
      categoryId: 0,
      name: "",
    },
    firmId: "",
    name: "",
    practiceArea: {
      id: "",
      name: "",
    },
    openDate: null,
    closedDate: null,
    nextCourtDate: null,
    originatingLawyer: defaultUser,
    state: {
      id: 0,
      name: "",
    },
    fileNumber: "",
    responsibleLawyers: [],
    status: 1,
  },

  relatedContacts: {
    relatedContacts: [],
  },

  permissions: {
    permission: { type: 1, permissions: [] },
    blockedUsers: [],
  },

  customFields: {
    customFields: [],
  },

  billing: {
    isBillable: true,
    billingPreference: {
      balanceNotificationSettings: {
        amount: 0,
        isPercentage: false,
        value: 0,
      },
      budgetNotificationSettings: {
        amount: 0,
        isPercentage: false,
        value: 0,
      },
      amount: 0,
      billingMethod: 2,
      courtAppearanceFee: 0,
    },
    sendInvoiceToAll: false,
    balanceNotifications: [],
    budgetNotifications: [],
    payers: [],
  },
};

export default function NewCasePage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const searchParams = useSearchParams();
  const currentStepId = searchParams.get("step") || newCaseSteps[0].id;
  const [lastSavedData, setLastSavedData] = useState<CaseFormStepsValues | null>(null);
  const [hasDraftData, setHasDraftData] = useState(false);
  const currentStepIndex = newCaseSteps.findIndex((step) => step.id === currentStepId);
  const currentStep = currentStepIndex >= 0 ? newCaseSteps[currentStepIndex] : newCaseSteps[0];

  const form = useForm<CaseFormStepsValues>({
    resolver: zodResolver(caseFormStepsSchema),
    values: {
      ...initialValues,
      generalInfo: {
        ...initialValues.generalInfo,
        firmId: session?.user?.FirmId || "",
      },
    },
    mode: "onChange",
  });

  const { handleSubmit, trigger: _, formState, watch, reset } = form;
  const { isValid } = formState;

  const formData = watch();

  const getDraftKey = useCallback(() => {
    return session?.user?.id ? `${PERSISTENCE_KEY}-${session.user.id}` : null;
  }, [session?.user?.id]);

  // Auto-save logic with proper dependency management
  useEffect(() => {
    if (!session?.user?.id || status !== "authenticated") return;

    const draftKey = getDraftKey();
    if (!draftKey) return;

    const savedData = localStorage.getItem(draftKey);
    if (savedData) {
      try {
        const parsedData = JSON.parse(savedData) as CaseFormStepsValues;
        reset({
          ...parsedData,
          generalInfo: {
            ...parsedData.generalInfo,
            firmId: session?.user?.FirmId || "", // Ensure firmId is always updated
          },
        });
        setLastSavedData(parsedData);
        setHasDraftData(true);
      } catch (error) {
        console.error("Failed to parse saved form data", error);
        localStorage.removeItem(draftKey);
      }
    }
  }, [session?.user?.id, status, getDraftKey, reset]);

  const clearDraft = useCallback(() => {
    const draftKey = getDraftKey();
    if (draftKey) {
      localStorage.removeItem(draftKey);
      setHasDraftData(false);
      setLastSavedData(null);
    }
  }, [getDraftKey]);

  const mutation = useMutation({
    mutationFn: CasesManager.create,
    onSuccess: () => {
      // clearDraft(); // Clear draft on successful submission
      showSuccessToast("Case created successfully", {
        description: "The new case has been added to the system.",
      });
      clearDraft();
      router.replace("/cases");
    },
    onError: (error) => {
      showErrorToast("Error creating case", {
        description: error.message,
      });
    },
  });

  const onSubmit = (data: CaseFormStepsValues) => {
    console.log({ data });
    const payload = {
      ...data.generalInfo,
      ...data.relatedContacts,
      ...data.permissions,
      ...data.customFields,
      ...data.billing,
    };
    mutation.mutate(payload);
  };

  const goToStep = async (stepId: string) => {
    // Validate current step before navigating
    // const stepField = stepId.split(".")[0];
    // const isValid = true; // await trigger(stepField as any);

    // if (isValid) {
    router.replace(`/cases/new?step=${stepId}`);
    // }
  };

  const nextStep = async () => {
    // Trigger validation for the current step's fields
    const isValid = await form.trigger(currentStep.id as any);

    if (isValid && currentStepIndex < newCaseSteps.length - 1) {
      router.push(`/cases/new?step=${newCaseSteps[currentStepIndex + 1].id}`);
    } else if (!isValid) {
      // Scroll to the first error if validation fails
      const firstError = Object.keys(form.formState.errors)[0];
      if (firstError) {
        document.getElementById(firstError)?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }
    }
  };

  const prevStep = () => {
    if (currentStepIndex > 0) {
      goToStep(newCaseSteps[currentStepIndex - 1].id);
    }
  };

  return (
    <div className="relative flex">
      {/* Sticky Sidebar Navigation (Desktop) */}
      <div className="sticky top-16 hidden h-[calc(100vh-4rem)] w-64 space-y-6 border-r bg-sidebar p-4 py-6 group-has-[[data-collapsible=icon]]/sidebar-wrapper:top-12 group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-[calc(100vh-3rem)] @3xl/main:block">
        <BackButton
          confirmDialog={{
            title: "Are you sure?",
            description: "You will lose any unsaved changes.",
          }}
          fallback="/cases"
          className="w-fit border-0 px-0! hover:bg-transparent"
        />

        <div>
          <div className="mb-4">
            <h3 className="mb-1 text-sm font-semibold">Steps</h3>
            <p className="text-xs text-muted-foreground">
              Fill in required fields to create a new case.
            </p>
          </div>

          <DesktopStepNavigation
            steps={newCaseSteps}
            currentStepId={currentStepId}
            onStepClick={goToStep}
          />
        </div>
      </div>

      {/* Main Content Area */}
      <PageWrapper className="flex-1 py-4 @3xl/main:max-w-3xl">
        <Form {...form}>
          <PageHeader title="New Case" description="Add a new case to the system" />

          {/* Mobile Step Navigation */}
          <div className="@3xl/main:hidden">
            <MobileStepNavigation
              steps={newCaseSteps}
              currentStepId={currentStepId}
              onStepClick={goToStep}
            />
          </div>

          {/* Form Content */}
          <div className="flex-1 bg-transparent px-0 @xl/page:rounded-lg @xl/page:bg-card @xl/page:px-4 @xl/page:py-6">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
              <div>
                <h2 className="mb-1 text-lg font-bold">{currentStep.label}</h2>
                <p className="text-sm text-accent-foreground">{currentStep.description}</p>
              </div>

              <currentStep.component className="space-y-4" />

              <div className="flex justify-between">
                <Button
                  type="button"
                  variant="outline"
                  onClick={prevStep}
                  disabled={currentStepIndex === 0}
                >
                  Previous
                </Button>

                {currentStepIndex < newCaseSteps.length - 1 ? (
                  <Button type="button" onClick={nextStep}>
                    Next
                  </Button>
                ) : (
                  <Button type="submit" disabled={!isValid || mutation.isPending}>
                    {mutation.isPending ? "Submitting..." : "Submit Case"}
                  </Button>
                )}
              </div>
            </form>
          </div>
        </Form>
      </PageWrapper>
    </div>
  );
}
