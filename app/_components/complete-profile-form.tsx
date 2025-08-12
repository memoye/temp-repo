"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { dismissToast, showErrorToast, showSuccessToast } from "@/lib/toast";
import { useForm } from "react-hook-form";
import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import Link from "next/link";
import { LoaderCircleIcon } from "lucide-react";
import { PhoneInput } from "@/components/ui/phone-input";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { PasswordRequirements } from "../(auth)/onboarding/_components/password-requirements";
import { Connect } from "@/services/connect";
import type { OnboardInvitedUserValues } from "@/types/connect";
import type { Country, CountryCode } from "@/types/common";

export const CompleteProfileForm = () => {
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptTermsError, setAcceptTermsError] = useState<string | null>(null);
  const [, setSelectedCountry] = useState<Country | null>(null); // selectedCountry

  const searchParams = useSearchParams();
  const code = searchParams.get("code") || "";
  const isGenerateInviteLink = searchParams.get("isGenerateLink") === "True";

  const form = useForm<OnboardInvitedUserValues>({
    values: {
      firstName: "",
      surName: "",
      email: "",
      password: "",
      dialCode: "",
      phoneNumber: "",
      confirmPassword: "",
      isGenerateInviteLink,
      code,
    },
  });

  const { data: countriesData, isLoading: isLoadingCountries } = useSuspenseQuery({
    queryKey: ["lookups", "countries"],
    queryFn: Connect.lookups.getCountries,
    select: (data) => data?.payload,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    staleTime: Infinity,
  });
  const countries = countriesData?.map((c) => c.code);

  const { mutate: completeUserInvitationMutation, isPending: isCompletingUserInvitation } =
    useMutation({
      mutationKey: ["onboarding", "complete-profile"],
      mutationFn: Connect.onboardInvitedUser,
      onError: (error) => {
        showErrorToast(error?.message || "An error occured. Please try again", {
          closeButton: true,
          description: !error?.message ? (
            <>
              If error persists, Contact{" "}
              <a
                className="text-primary underline"
                href={`mailto:hello@chronica.legal?subject=${encodeURIComponent("Profile Completion Error")}`}
              >
                hello@chronica.legal
              </a>
            </>
          ) : error?.message.includes("already exists") ? (
            <Link onClick={() => dismissToast()} href="/login" className="text-primary">
              Proceed to Login
            </Link>
          ) : null,
        });
      },
      onSuccess: (data) => {
        showSuccessToast(data?.message || "Success!", {
          description: "You will be redirected shortly",
          closeButton: true,
        });
        signIn("login");
      },
    });

  function onSubmit(values: OnboardInvitedUserValues) {
    // eslint-disable @typescript-eslint/no-unused-vars
    const { email, ...rest } = values;

    const payload = {
      ...rest,
      phoneNumber: values.phoneNumber.replace(values?.dialCode, ""),
      ...(values.isGenerateInviteLink && { email }), // Only include email if isGenerateInviteLink is true
      confirmPassword: "",
    };

    setAcceptTermsError(null);

    if (!acceptedTerms) {
      setAcceptTermsError("Check the box to accept terms");
      return void showErrorToast("Please accept the terms and conditions to continue.");
    }

    if (!values.code) {
      return void showErrorToast("Invalid invite link!", {
        description:
          "Confirm that the invite link is correct. Kindly request a new invite link if you are unsure.",
      });
    }

    completeUserInvitationMutation(payload);
  }

  const handleCountrySelect = (country: CountryCode) => {
    const currentCountry = countriesData?.find((c) => c.code === country);
    setSelectedCountry(currentCountry || null);
    form.setValue("dialCode", currentCountry?.dialCode || "");
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <div className="mb-4 space-y-3">
          <div className="grid gap-3.75 md:grid-cols-2 md:gap-x-7 md:gap-y-5">
            <FormField
              control={form.control}
              name="firstName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel aria-required>First Name</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Enter your first name" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="surName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel aria-required>Surname</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Enter your surname" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div
            className={cn(
              "grid gap-3.75 md:gap-x-7 md:gap-y-5",
              isGenerateInviteLink ? "md:grid-cols-2" : "",
            )}
          >
            <FormField
              control={form.control}
              name="phoneNumber"
              render={({ field, fieldState }) => (
                <FormItem>
                  <FormLabel aria-required>Phone Number</FormLabel>
                  <FormControl>
                    <PhoneInput
                      key={String(isLoadingCountries)}
                      className={fieldState.error && "border-destructive"}
                      loadingCountries={isLoadingCountries}
                      countries={countries}
                      placeholder="Enter your phone number"
                      {...field}
                      hasError={fieldState.invalid}
                      onCountryChange={(country) => handleCountrySelect(country!)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {isGenerateInviteLink && (
              <FormField
                control={form.control}
                name="email"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel aria-required>Email</FormLabel>
                    <FormControl>
                      <Input
                        className={cn(fieldState.error && "border-destructive")}
                        {...field}
                        placeholder="Enter your email address"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
          </div>

          <div className="grid gap-3.75 md:grid-cols-2 md:gap-x-7 md:gap-y-5">
            <FormField
              control={form.control}
              name="password"
              render={({ field, fieldState }) => (
                <FormItem>
                  <FormLabel aria-required>Password</FormLabel>
                  <FormControl>
                    <Input
                      className={cn(fieldState.error && "border-destructive")}
                      type="password"
                      {...field}
                      required
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field, fieldState }) => (
                <FormItem>
                  <FormLabel aria-required>Confirm Password</FormLabel>
                  <FormControl>
                    <Input
                      className={cn(fieldState.error && "border-destructive")}
                      type="password"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        <PasswordRequirements password={form.watch("password")} />

        <div className="!mt-12 !mb-14 space-y-2">
          <div className="flex items-start space-x-2 sm:items-center">
            <Checkbox
              id="terms"
              onCheckedChange={(checked) => setAcceptedTerms(Boolean(checked))}
              className="border-input"
            />
            <label
              htmlFor="terms"
              className="text-sm leading-snug font-medium text-pretty text-foreground peer-disabled:cursor-not-allowed peer-disabled:opacity-70 md:leading-none"
            >
              I agree to Chronica&trade;{" "}
              <Link className="text-primary underline" href="#">
                Privacy Policy
              </Link>{" "}
              and{" "}
              <Link className="text-primary underline" href="#">
                Terms of Use
              </Link>
              .
            </label>
          </div>

          {acceptTermsError && (
            <p className="text-xs font-medium text-destructive">{acceptTermsError}</p>
          )}
        </div>

        <Button
          disabled={isCompletingUserInvitation}
          className="w-full"
          size="lg"
          type="submit"
        >
          {isCompletingUserInvitation ? (
            <span className="flex animate-pulse items-center gap-2">
              <LoaderCircleIcon className="size-6 animate-spin" />
              Please wait
            </span>
          ) : (
            "Continue"
          )}
        </Button>
      </form>
    </Form>
  );
};
