"use client";

import { Formik, Form, Field, ErrorMessage } from "formik";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { post } from "@/lib/axios";
import {
  REPLY_AS_VALUES,
  REPLY_VISIBILITY_VALUES,
  ticketReplyCreateSchema,
} from "@/validations/ticket.schema";

const visibilityLabels = { PUBLIC: "Public (customer-visible)", INTERNAL: "Internal only" };

const replyAsLabels = { ADMIN: "Admin", SUPPORT: "Support", TECHNICIAN: "Technician" };

const initialValues = {
  body: "",
  visibility: "PUBLIC",
  replyAs: "ADMIN",
};

/** @param {{ ticketId: string }} props */
export function TicketReplyForm({ ticketId }) {
  const router = useRouter();

  return (
    <div className="mt-6 rounded-lg border border-dashed border-border bg-muted/20 p-4">
      <h3 className="text-sm font-medium text-foreground">Add reply</h3>
      <Formik
        initialValues={initialValues}
        validationSchema={ticketReplyCreateSchema}
        onSubmit={async (values, { resetForm, setSubmitting }) => {
          try {
            await post(`/tickets/${ticketId}/replies`, values);
            toast.success("Reply posted.");
            resetForm();
            router.refresh();
          } catch (e) {
            const msg =
              e && typeof e === "object" && "normalizedMessage" in e
                ? String(e.normalizedMessage)
                : "Could not post reply.";
            toast.error(msg);
          } finally {
            setSubmitting(false);
          }
        }}
      >
        {({ isSubmitting }) => (
          <Form className="mt-3 space-y-3">
            <div className="space-y-2">
              <Label htmlFor="reply-body">Message</Label>
              <Field as={Textarea} id="reply-body" name="body" rows={4} className="resize-y" />
              <ErrorMessage name="body" component="p" className="text-sm text-destructive" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="reply-visibility">Visibility</Label>
                <Field
                  as="select"
                  id="reply-visibility"
                  name="visibility"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  {REPLY_VISIBILITY_VALUES.map((v) => (
                    <option key={v} value={v}>
                      {visibilityLabels[v] ?? v}
                    </option>
                  ))}
                </Field>
                <ErrorMessage name="visibility" component="p" className="text-sm text-destructive" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reply-as">Reply as</Label>
                <Field
                  as="select"
                  id="reply-as"
                  name="replyAs"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  {REPLY_AS_VALUES.map((v) => (
                    <option key={v} value={v}>
                      {replyAsLabels[v] ?? v}
                    </option>
                  ))}
                </Field>
                <ErrorMessage name="replyAs" component="p" className="text-sm text-destructive" />
              </div>
            </div>
            <Button type="submit" size="sm" disabled={isSubmitting}>
              {isSubmitting ? "Posting…" : "Post reply"}
            </Button>
          </Form>
        )}
      </Formik>
    </div>
  );
}
