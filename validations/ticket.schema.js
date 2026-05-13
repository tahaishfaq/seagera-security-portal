import * as yup from "yup";

export const TICKET_SOURCE_VALUES = [
  "PORTAL",
  "EMAIL",
  "ADMIN",
  "MONITORING_CENTER",
  "PATROL_COMPANY",
  "WEBSITE",
];

export const TICKET_PRIORITY_VALUES = ["LOW", "MEDIUM", "HIGH", "URGENT"];

export const TICKET_STATUS_VALUES = [
  "NEW",
  "OPEN",
  "WAITING_FOR_CUSTOMER",
  "ASSIGNED_TO_TECHNICIAN",
  "ESCALATED_TO_ADMIN",
  "RESOLVED",
  "CLOSED",
];

export const REPLY_VISIBILITY_VALUES = ["PUBLIC", "INTERNAL"];

export const REPLY_AS_VALUES = ["ADMIN", "SUPPORT", "TECHNICIAN"];

const idOrEmpty = () =>
  yup
    .string()
    .nullable()
    .transform((v) => (v === "" ? null : v));

export const ticketCreateSchema = yup.object({
  customerId: idOrEmpty().optional(),
  leadId: idOrEmpty().optional(),
  subject: yup.string().trim().min(1, "Required").required(),
  description: yup.string().trim().min(1, "Required").required(),
  source: yup.string().oneOf(TICKET_SOURCE_VALUES).default("ADMIN"),
  priority: yup.string().oneOf(TICKET_PRIORITY_VALUES).default("MEDIUM"),
  status: yup.string().oneOf(TICKET_STATUS_VALUES).default("NEW"),
  assignedToId: idOrEmpty().optional(),
});

export const ticketUpdateSchema = yup
  .object({
    status: yup.string().oneOf(TICKET_STATUS_VALUES).optional(),
    priority: yup.string().oneOf(TICKET_PRIORITY_VALUES).optional(),
    assignedToId: idOrEmpty().optional(),
    subject: yup.string().trim().min(1).optional(),
    description: yup.string().trim().min(1).optional(),
  })
  .noUnknown(true);

export const ticketReplyCreateSchema = yup.object({
  body: yup.string().trim().min(1, "Message is required").required(),
  visibility: yup.string().oneOf(REPLY_VISIBILITY_VALUES).required(),
  replyAs: yup.string().oneOf(REPLY_AS_VALUES).required(),
});

export const ticketInternalNoteCreateSchema = yup.object({
  note: yup.string().trim().min(1, "Note is required").required(),
});
