"use client";

import { Formik, Form, Field, ErrorMessage } from "formik";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { post } from "@/lib/axios";
import {
  LEAD_SOURCE_VALUES,
  LEAD_STATUS_VALUES,
  leadCreateSchema,
} from "@/validations/lead.schema";

const sourceLabels = {
  WEBSITE: "Website",
  MANUAL: "Manual",
  EMAIL: "Email",
  PHONE: "Phone",
  DRIVING: "Driving",
};

const statusLabels = {
  NEW: "New",
  CONTACTED: "Contacted",
  INTERESTED: "Interested",
  MEETING_BOOKED: "Meeting booked",
  OFFER_SENT: "Offer sent",
  WON: "Won",
  LOST: "Lost",
  DO_NOT_CONTACT: "Do not contact",
};

const initialValues = {
  companyName: "",
  contactPerson: "",
  email: "",
  phone: "",
  address: "",
  source: "MANUAL",
  note: "",
  photoUrl: "",
  followUpDate: "",
  status: "NEW",
};

export function NewLeadForm() {
  const router = useRouter();

  return (
    <Card className="max-w-2xl border-border shadow-sm">
      <CardHeader>
        <CardTitle>Lead details</CardTitle>
        <CardDescription>Required fields are marked. You can set pipeline status and follow-up after save.</CardDescription>
      </CardHeader>
      <CardContent>
        <Formik
          initialValues={initialValues}
          validationSchema={leadCreateSchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              const payload = {
                ...values,
                followUpDate: values.followUpDate || null,
                note: values.note?.trim() ? values.note.trim() : null,
              };
              const res = await post("/leads", payload);
              const lead = res.data?.data?.lead;
              if (!lead?.id) {
                toast.error("Unexpected response from server.");
                return;
              }
              toast.success("Lead created.");
              router.push(`/admin/leads/${lead.id}`);
              router.refresh();
            } catch (e) {
              const msg =
                e && typeof e === "object" && "normalizedMessage" in e
                  ? String(e.normalizedMessage)
                  : "Could not create lead.";
              toast.error(msg);
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ isSubmitting }) => (
            <Form className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="companyName">Company name</Label>
                  <Field as={Input} id="companyName" name="companyName" autoComplete="organization" />
                  <ErrorMessage name="companyName" component="p" className="text-sm text-destructive" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contactPerson">Contact person</Label>
                  <Field as={Input} id="contactPerson" name="contactPerson" autoComplete="name" />
                  <ErrorMessage name="contactPerson" component="p" className="text-sm text-destructive" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Field as={Input} id="email" name="email" type="email" autoComplete="email" />
                  <ErrorMessage name="email" component="p" className="text-sm text-destructive" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Field as={Input} id="phone" name="phone" type="tel" autoComplete="tel" />
                  <ErrorMessage name="phone" component="p" className="text-sm text-destructive" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="source">Source</Label>
                  <Field
                    as="select"
                    id="source"
                    name="source"
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    {LEAD_SOURCE_VALUES.map((v) => (
                      <option key={v} value={v}>
                        {sourceLabels[v] ?? v}
                      </option>
                    ))}
                  </Field>
                  <ErrorMessage name="source" component="p" className="text-sm text-destructive" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Field
                    as="select"
                    id="status"
                    name="status"
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    {LEAD_STATUS_VALUES.map((v) => (
                      <option key={v} value={v}>
                        {statusLabels[v] ?? v}
                      </option>
                    ))}
                  </Field>
                  <ErrorMessage name="status" component="p" className="text-sm text-destructive" />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="address">Address</Label>
                  <Field as={Input} id="address" name="address" autoComplete="street-address" />
                  <ErrorMessage name="address" component="p" className="text-sm text-destructive" />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="photoUrl">Photo URL (optional)</Label>
                  <Field as={Input} id="photoUrl" name="photoUrl" type="url" placeholder="https://…" />
                  <ErrorMessage name="photoUrl" component="p" className="text-sm text-destructive" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="followUpDate">Follow-up date</Label>
                  <Field as={Input} id="followUpDate" name="followUpDate" type="date" />
                  <ErrorMessage name="followUpDate" component="p" className="text-sm text-destructive" />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="note">Note</Label>
                  <Field as={Textarea} id="note" name="note" rows={4} className="resize-y" />
                  <ErrorMessage name="note" component="p" className="text-sm text-destructive" />
                </div>
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Saving…" : "Create lead"}
                </Button>
                <Button type="button" variant="outline" disabled={isSubmitting} onClick={() => router.back()}>
                  Cancel
                </Button>
              </div>
            </Form>
          )}
        </Formik>
      </CardContent>
    </Card>
  );
}
