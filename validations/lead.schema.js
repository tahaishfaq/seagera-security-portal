import * as yup from "yup";

export const LEAD_SOURCE_VALUES = [
  "WEBSITE",
  "MANUAL",
  "EMAIL",
  "PHONE",
  "DRIVING",
];

export const LEAD_STATUS_VALUES = [
  "NEW",
  "CONTACTED",
  "INTERESTED",
  "MEETING_BOOKED",
  "OFFER_SENT",
  "WON",
  "LOST",
  "DO_NOT_CONTACT",
];

const optionalTrimmed = () =>
  yup
    .string()
    .transform((v) => {
      if (v == null) return null;
      if (typeof v !== "string") return v;
      const t = v.trim();
      return t === "" ? null : t;
    })
    .nullable();

export const leadCreateSchema = yup.object({
  companyName: yup.string().trim().min(1, "Required").required(),
  contactPerson: yup.string().trim().min(1, "Required").required(),
  email: yup.string().trim().email().required(),
  phone: optionalTrimmed(),
  address: optionalTrimmed(),
  source: yup.string().oneOf(LEAD_SOURCE_VALUES).required(),
  note: optionalTrimmed(),
  photoUrl: yup
    .string()
    .nullable()
    .transform((v) => (v === "" ? null : v))
    .test("url", "Must be a valid URL", (v) => !v || /^https?:\/\//i.test(v)),
  followUpDate: yup
    .mixed()
    .nullable()
    .transform((val) => {
      if (val === "" || val == null) return null;
      const d = val instanceof Date ? val : new Date(val);
      return Number.isNaN(d.getTime()) ? null : d;
    }),
  status: yup.string().oneOf(LEAD_STATUS_VALUES).default("NEW"),
});

/** Client form: status + pipeline fields (detail page quick edit). */
export const leadQuickUpdateSchema = yup.object({
  status: yup.string().oneOf(LEAD_STATUS_VALUES).required(),
  note: optionalTrimmed(),
  followUpDate: yup
    .mixed()
    .nullable()
    .transform((val) => {
      if (val === "" || val == null) return null;
      const d = val instanceof Date ? val : new Date(val);
      return Number.isNaN(d.getTime()) ? null : d;
    }),
});

export const leadUpdateSchema = yup
  .object({
    companyName: yup.string().trim().min(1).optional(),
    contactPerson: yup.string().trim().min(1).optional(),
    email: yup.string().trim().email().optional(),
    phone: optionalTrimmed().optional(),
    address: optionalTrimmed().optional(),
    source: yup.string().oneOf(LEAD_SOURCE_VALUES).optional(),
    note: optionalTrimmed().optional(),
    photoUrl: yup
      .string()
      .nullable()
      .transform((v) => (v === "" ? null : v))
      .test("url", "Must be a valid URL", (v) => !v || /^https?:\/\//i.test(v))
      .optional(),
    followUpDate: yup
      .mixed()
      .nullable()
      .transform((val) => {
        if (val === "" || val == null) return null;
        const d = val instanceof Date ? val : new Date(val);
        return Number.isNaN(d.getTime()) ? null : d;
      })
      .optional(),
    status: yup.string().oneOf(LEAD_STATUS_VALUES).optional(),
    convertedCustomerId: yup
      .string()
      .nullable()
      .transform((v) => (v === "" ? null : v))
      .optional(),
  })
  .noUnknown(true);
