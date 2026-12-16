# Next.js template

This is a Next.js template with shadcn/ui.

## Neon PostgreSQL

Requirements: a Neon database and Bun.

1. If needed, create `.env` from `.env.example`, then set `DATABASE_URL` to
   your Neon pooled connection string.
2. Apply the checked-in migration with `bun run db:migrate`.
3. Start the app with `bun run dev`.

After changing the Drizzle schema, run `bun run db:generate` and then
`bun run db:migrate`.

## Adding components

To add components to your app, run the following command:

```bash
npx shadcn@latest add button
```

This will place the ui components in the `components` directory.

## Using components

To use the components in your app, import them as follows:

```tsx
import { Button } from "@/components/ui/button"
```
