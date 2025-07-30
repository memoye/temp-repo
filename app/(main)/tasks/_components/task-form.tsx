"use client";

import { FormModal } from "@/app/_components/form-modal";
import { Button } from "@/components/ui/button";
import { Form, FormField, FormItem } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

export function TaskForm({ hideSubmitButton }: { hideSubmitButton?: boolean }) {
  const form = useForm();

  function onSubmit(values: any) {
    console.log("submit", values);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <FormField
          control={form.control}
          name="hello"
          render={({ field }) => (
            <FormItem>
              <Input placeholder="hello" {...field} />
            </FormItem>
          )}
        />

        <Button id="submit-task" hidden={hideSubmitButton}>
          Submit
        </Button>
      </form>
    </Form>
  );
}
