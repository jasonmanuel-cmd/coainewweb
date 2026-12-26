import { z } from "zod";
import { submissionIdField } from "./contact-marketing";

/** The short "call me back" form: a name and a phone number, nothing else required. */
export const callbackSchema = z.object({
  service: z.enum(["Business Transition", "Contractor Revenue Review"]).optional(),
  team: z.string().trim().max(40).optional(),
  goal: z.string().trim().max(60).optional(),
  obstacle: z.string().trim().max(60).optional(),
  budget: z.string().trim().max(40).optional(),
  task: z.string().trim().max(240).optional(),
  submission_id: submissionIdField,
  turnstileToken: z.string().optional().default(""),
  first_name: z.string().trim().min(1).max(200),
  phone: z.string().trim().min(7).max(80).refine(value => value.replace(/\D/g, "").length >= 7, "Enter a valid phone number."),
  company: z.string().max(200).optional().default(""),
  contact_reference: z.string().max(200).optional().default("")
});
