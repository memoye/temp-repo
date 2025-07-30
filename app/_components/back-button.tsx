"use client";

import { Button, buttonVariants } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import type { VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useBack } from "@/hooks/use-back";

interface BackButtonProps extends VariantProps<typeof buttonVariants> {
  fallback?: string;
  className?: string;
  children?: React.ReactNode;
  title?: string;
  hideDefaultIcon?: boolean;
  confirmDialog?:
    | {
        title: string;
        description?: string;
        confirmText?: string;
        cancelText?: string;
      }
    | boolean;
}

export function BackButton({
  fallback,
  className,
  variant = "outline",
  size = "default",
  children,
  title,
  confirmDialog,
  hideDefaultIcon,
}: BackButtonProps) {
  const [showDialog, setShowDialog] = useState(false);
  const performNavigation = useBack(fallback);

  const handleBack = () => {
    if (confirmDialog) {
      setShowDialog(true);
      return;
    }

    performNavigation();
  };

  return (
    <>
      <Button
        id="back-button"
        variant={variant}
        size={size}
        onClick={handleBack}
        className={cn(
          "cursor-pointer text-accent-foreground hover:text-foreground",
          className,
        )}
        title={title}
      >
        {!hideDefaultIcon && <ArrowLeft className="size-4" />}
        {children || "Back"}
      </Button>
      {/* TODO: Add optional confirmation dialog */}
      {confirmDialog && (
        <AlertDialog open={showDialog} onOpenChange={setShowDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {confirmDialog !== true ? confirmDialog.title : "Are you sure?"}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {confirmDialog !== true
                  ? confirmDialog.description
                  : `Click "${(confirmDialog as unknown as { confirmText: string }).confirmText || "Confirm"}" to leave the page, or "${(confirmDialog as unknown as { cancelText: string }).cancelText || "Cancel"}" to stay.`}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>
                {confirmDialog !== true ? confirmDialog.cancelText || "Cancel" : "Cancel"}
              </AlertDialogCancel>
              <AlertDialogAction onClick={performNavigation}>
                {confirmDialog !== true ? confirmDialog.confirmText || "Confirm" : "Confirm"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </>
  );
}
