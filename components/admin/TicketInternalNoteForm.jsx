"use client";

import { Formik, Form, Field, ErrorMessage } from "formik";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { post } from "@/lib/axios";
import { ticketInternalNoteCreateSchema } from "@/validations/ticket.schema";

const initialValues = { note: "" };

/** @param {{ ticketId: string }} props */
export function TicketInternalNoteForm({ ticketId }) {
  const router = useRouter();

  return (
    <div className="mt-6 rounded-lg border border-dashed border-border bg-muted/20 p-4">
      <h3 className="text-sm font-medium text-foreground">Add internal note</h3>
      <Formik
        initialValues={initialValues}
        validationSchema={ticketInternalNoteCreateSchema}
        onSubmit={async (values, { resetForm, setSubmitting }) => {
          try {
            await post(`/tickets/${ticketId}/internal-notes`, values);
            toast.success("Note saved.");
            resetForm();
            router.refresh();
          } catch (e) {
            const msg =
              e && typeof e === "object" && "normalizedMessage" in e
                ? String(e.normalizedMessage)
                : "Could not save note.";
            toast.error(msg);
          } finally {
            setSubmitting(false);
          }
        }}
      >
        {({ isSubmitting }) => (
          <Form className="mt-3 space-y-3">
            <div className="space-y-2">
              <Label htmlFor="internal-note">Note</Label>
              <Field as={Textarea} id="internal-note" name="note" rows={3} className="resize-y" />
              <ErrorMessage name="note" component="p" className="text-sm text-destructive" />
            </div>
            <Button type="submit" size="sm" variant="secondary" disabled={isSubmitting}>
              {isSubmitting ? "Saving…" : "Save note"}
            </Button>
          </Form>
        )}
      </Formik>
    </div>
  );
}
