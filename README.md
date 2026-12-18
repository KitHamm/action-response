# @kithamm/action-response

[![CI](https://github.com/KitHamm/action-response/actions/workflows/ci.yml/badge.svg)](https://github.com/KitHamm/action-response/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)

A typed response shape for Next.js Server Actions, plus small helpers for
building it. Console-free, dependency-light (only `zod`, for form field
error mapping) — drop it into any project that wants a consistent
success/error/payload/form-error pattern for its actions.

## Why this exists

Every Server Action I wrote returned something slightly different: `{ error: "..." }`
in one, `{ success: false, message }` in another, a thrown exception in a third, and
each form had its own ad-hoc way of surfacing Zod errors. This package is the one
shape I settled on: a discriminated union on `ok`, so TypeScript narrows the
result for you, with typed payloads, error codes and per-field form errors on top.

Part of a small set of Next.js utilities I use in my own projects. See also
[`@kithamm/logger`](https://github.com/KitHamm/logger), a structured logger with
optional remote shipping.

## Status

This repo is published as an example of my code, not as a package for general use. It isn't on npm, and I don't offer support or versioning guarantees. The implementation is two small files, [`action-response.ts`](action-response.ts) and [`types/ActionResponse.ts`](types/ActionResponse.ts), so you're welcome to read them or copy them into your own project (the only dependency is `zod`).

## Usage

```ts
"use server";

import { ActionResponse, ok, err } from "./action-response";

export async function deleteThing(id: string): Promise<ActionResponse> {
	const thing = await db.thing.findUnique({ where: { id } });
	if (!thing) return err("Thing not found", "NOT_FOUND");

	await db.thing.delete({ where: { id } });
	return ok("Thing deleted");
}
```

### Payload responses

```ts
import { ActionPayloadResponse, okPayload, err } from "./action-response";

export async function getThing(id: string): Promise<ActionPayloadResponse<Thing>> {
	const thing = await db.thing.findUnique({ where: { id } });
	if (!thing) return err("Thing not found", "NOT_FOUND");

	return okPayload("Thing found", thing);
}
```

### Form responses

`errForm` maps a Zod validation error into per-field messages (keyed by each
issue's first path segment), for surfacing under the relevant form field.

```ts
import { ActionFormResponse, errForm, ok } from "./action-response";
import { thingSchema } from "./schema";

export async function createThing(formData: FormData): Promise<ActionFormResponse<typeof thingSchema.shape>> {
	const parsed = thingSchema.safeParse(Object.fromEntries(formData));
	if (!parsed.success) return errForm("Validation failed", parsed.error, "VALIDATION");

	await db.thing.create({ data: parsed.data });
	return ok("Thing created");
}
```

`ActionFormPayloadResponse<TSchema, TPayload>` combines both: a payload on
success, per-field errors on validation failure.

### Confirmation / structured error payloads

`errPayload` returns a failure that carries typed data, e.g. to ask the client
to confirm before proceeding. Use code `"CONFIRM"` and render the payload
client-side instead of encoding it in a message or field error.

```ts
import { ActionConfirmResponse, errPayload, ok } from "./action-response";

type Offer = { id: string; title: string; startDate: string; endDate: string };

export async function blockDates(input: Input, confirm = false): Promise<ActionConfirmResponse<{ offers: Offer[] }>> {
	const offers = await findOffersInTheWay(input);
	if (offers.length && !confirm) return errPayload("These dates have an offer on them.", { offers }, "CONFIRM");
	// ...
	return ok("Dates blocked");
}
```

Client: `if (!res.ok && res.code === "CONFIRM") showModal(res.payload.offers)`.

## Development

```bash
npm test          # Vitest
npm run typecheck
npm run build
```

## API

- `ok(message)` / `okPayload(message, payload)` — success responses
- `err(message, code?)` — error response (`code` is one of `RESPONSE_CODE`)
- `errPayload(message, payload, code?)` — error response carrying a typed payload
- `errForm(message, zodError?, code?)` — error response with per-field messages
- Types: `ActionResponse`, `ActionPayloadResponse<T>`, `ActionConfirmResponse<T>`, `ResponseErrorPayload<T>`, `ActionFormResponse<TSchema>`,
  `ActionFormPayloadResponse<TSchema, TPayload>`, `FormFields<TSchema>`, `RESPONSE_CODE`

## License

[MIT](LICENSE)
