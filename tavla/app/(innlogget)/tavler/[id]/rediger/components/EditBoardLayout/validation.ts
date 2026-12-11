import { z } from 'zod'

export const layoutSchema = z.enum([
    'auto',
    'horizontal',
    'vertical',
    'highlight',
    'grid',
])
export type LayoutValue = z.infer<typeof layoutSchema>
