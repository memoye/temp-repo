import { CommentEditor } from "@/components/editor/comment/comment-editor";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTrigger } from "@/components/ui/dialog";
import {
  EmojiPicker,
  EmojiPickerContent,
  EmojiPickerFooter,
  EmojiPickerSearch,
} from "@/components/ui/emoji-picker";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { LoadingDots } from "@/components/ui/loading-dots";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { cn } from "@/lib/utils";
import { taskCommentSchema } from "@/schemas/tasks-schema";
import { CasesManager } from "@/services/case-manager";
import { Task } from "@/types/tasks";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2Icon, PaperclipIcon, PlusIcon, SendIcon, SmilePlusIcon } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

export function TaskCommentForm({
  className,
  taskId,
}: {
  taskId?: Task["id"];
  className?: string;
}) {
  const queryClient = useQueryClient();
  const [emojiOpen, setEmojiOpen] = useState(false);

  const form = useForm({
    resolver: zodResolver(taskCommentSchema),
    values: { id: taskId || 0, comment: "" },
  });

  const { mutate, isPending } = useMutation({
    mutationKey: ["tasks", "create-comment"],
    mutationFn: CasesManager.tasks.createComment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks", taskId] });
      // showSuccessToast()
      form.reset();
    },
    onError: (error) => {
      showErrorToast(error.message, { closeButton: true });
    },
  });

  function onSubmit(values: z.infer<typeof taskCommentSchema>) {
    mutate(values);
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit, (error) =>
          showErrorToast(error.comment?.message ?? "", { closeButton: true }),
        )}
        className={className}
      >
        <div className="rounded-lg border border-dashed bg-muted">
          <FormField
            control={form.control}
            name="comment"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <CommentEditor
                    // key={field.value}
                    placeholder="Write a comment..."
                    className="rounded-md"
                    initialHtml={field.value}
                    onChange={field.onChange}
                  />
                </FormControl>
                {/* <FormMessage /> */}
              </FormItem>
            )}
          />

          <div className="flex items-center justify-between px-4 py-2">
            <div className="flex items-center gap-2">
              <Popover open={emojiOpen} onOpenChange={setEmojiOpen}>
                <PopoverTrigger asChild>
                  <Button size="icon-sm" variant="ghost" type="button">
                    <SmilePlusIcon />
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="start" className="w-fit p-0">
                  <EmojiPicker
                    className="h-50"
                    // onEmojiSelect={({ emoji, label }) => toast(`${emoji} ${label}`)}
                  >
                    <EmojiPickerSearch />
                    <EmojiPickerContent />
                    <EmojiPickerFooter />
                  </EmojiPicker>
                </PopoverContent>
              </Popover>

              <Button type="button" size="icon-sm" variant="ghost">
                <PlusIcon className="size-4" />
              </Button>
              {/* <Popover>
                <PopoverTrigger asChild>
                </PopoverTrigger>
                <PopoverContent align="start" className="text-sm">
                  TODO: Attachment logic
                </PopoverContent>
              </Popover> */}
              <Button type="button" size="icon-sm" variant="ghost">
                <PaperclipIcon className="size-4" />
              </Button>
              {/* <Popover>
                <PopoverTrigger asChild>
                </PopoverTrigger>
                <PopoverContent align="start" className="text-sm">
                  TODO: Attachment logic
                </PopoverContent>
              </Popover> */}
            </div>

            <div>
              <button
                type="submit"
                className="relative inline-grid aspect-square place-items-center p-0 text-primary disabled:text-muted-foreground"
                disabled={!form.formState.isValid || isPending}
              >
                {isPending && (
                  <span className="absolute inset-0 inline-grid animate-in place-items-center rounded-sm bg-muted/50 backdrop-blur-xs fade-in-50 zoom-in">
                    <LoadingDots size="sm" />
                  </span>
                )}
                <svg
                  width="30"
                  height="30"
                  viewBox="0 0 31 30"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M20.6754 3.70079L9.38789 7.45079C1.80039 9.98829 1.80039 14.1258 9.38789 16.6508L12.7379 17.7633L13.8504 21.1133C16.3754 28.7008 20.5254 28.7008 23.0504 21.1133L26.8129 9.83829C28.4879 4.77579 25.7379 2.01329 20.6754 3.70079ZM21.0754 10.4258L16.3254 15.2008C16.1379 15.3883 15.9004 15.4758 15.6629 15.4758C15.4254 15.4758 15.1879 15.3883 15.0004 15.2008C14.6379 14.8383 14.6379 14.2383 15.0004 13.8758L19.7504 9.10079C20.1129 8.73829 20.7129 8.73829 21.0754 9.10079C21.4379 9.46329 21.4379 10.0633 21.0754 10.4258Z"
                    fill="currentColor"
                  />
                </svg>

                <span className="sr-only">Comment</span>
              </button>
            </div>
          </div>
        </div>
      </form>
    </Form>
  );
}
