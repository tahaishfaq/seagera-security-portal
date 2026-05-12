import * as yup from "yup";

export const ticketCreateSchema = yup.object({
  customerId: yup.string().nullable(),
  leadId: yup.string().nullable(),
  subject: yup.string().required(),
  description: yup.string().required(),
  source: yup.string().required(),
  priority: yup.string().required(),
  assignedToId: yup.string().nullable(),
});

export const ticketReplySchema = yup.object({
  body: yup.string().required(),
  visibility: yup.string().oneOf(["PUBLIC", "INTERNAL"]).required(),
  replyAs: yup.string().oneOf(["ADMIN", "SUPPORT", "TECHNICIAN"]).required(),
});
