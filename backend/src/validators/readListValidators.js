import {z} from 'zod';

const addToReadListSchema = z.object({
  book: z.object({
    googleId: z.string(),
    title: z.string(),
    authors: z.array(z.string()).optional(),
    thumbnail: z.string().optional(),
    publisher: z.string().optional(),
    publishedYear: z.number().nullable().optional(),
    description: z.string().optional(),
  }),
  status: z.enum(["TBR", "CURRENTLY_READING", "READ", "DNF"]).optional(),
  rating: z.number().int().min(1).max(5).nullable().optional(),
  review: z.string().optional(),
});


export {addToReadListSchema};

