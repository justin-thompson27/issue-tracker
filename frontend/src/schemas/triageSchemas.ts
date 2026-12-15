import { z } from 'zod'

export const triageTitleSchema = z.object({
  title: z.string().min(1).max(80),
  reason: z.string().min(1).max(120),
})

export type TriageTitleSuggestion = z.infer<
  typeof triageTitleSchema
>