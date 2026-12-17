// src/schema/userSchemas.ts
import { z } from "zod";
import { roleNames } from "../permissions.js";
 
export const setRoleSchema = z.object({
  role: z.enum(roleNames), //A role that is not one of the five is a 400 before better-auth is ever asked.
});

// src/schema/userSchemas.ts
export const employeeStatuses = ["hired", "on-leave", "banned"] as const;
export const employeeStatusSchema = z.enum(['hired', 'on-leave', 'banned'])


export const ExtendedUserRefSchema = setRoleSchema.extend({
  userId: z.string(),
  fullName: z.string(),
  email: z.string().email().optional(),
  employeeStatus: employeeStatusSchema.optional(),
  createdAt: z.coerce.date().optional(),
  timeAtCompany: z.number().optional(),
  role: z.string().optional(),
   employmentEndedAt: z.coerce.date().nullable().optional(),
})

export const combinedUserRefSchema = ExtendedUserRefSchema;


export type EmployeeStatus = z.infer<typeof employeeStatusSchema>
export type CombinedExtendedUser = z.infer<typeof combinedUserRefSchema> 