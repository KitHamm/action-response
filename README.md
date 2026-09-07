# @kithamm/action-response

A typed response shape for Next.js Server Actions, plus small helpers for
building it. Console-free, dependency-light (only `zod`, for form field
error mapping) — drop it into any project that wants a consistent
success/error/payload/form-error pattern for its actions.

## Install

```bash
npm install @kithamm/action-response
```

This registry is private (GitHub Packages). Add to your project's `.npmrc`:

```
@kithamm:registry=https://npm.pkg.github.com
```

and authenticate with a GitHub personal access token that has `read:packages`
scope (`//npm.pkg.github.com/:_authToken=<token>` in `.npmrc` or `~/.npmrc`).

## Usage

```ts
"use server";

import { ActionResponse, ok, err } from "@kithamm/action-response";

export async function deleteThing(id: string): Promise<ActionResponse> {
	const thing = await db.thing.findUnique({ where: { id } });
	if (!thing) return err("Thing not found", "NOT_FOUND");

	await db.thing.delete({ where: { id } });
	return ok("Thing deleted");
}
```

### Payload responses

```ts
import { ActionPayloadResponse, okPayload, err } from "@kithamm/action-response";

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
import { ActionFormResponse, errForm, ok } from "@kithamm/action-response";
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

## API

- `ok(message)` / `okPayload(message, payload)` — success responses
- `err(message, code?)` — error response (`code` is one of `RESPONSE_CODE`)
- `errForm(message, zodError?, code?)` — error response with per-field messages
- Types: `ActionResponse`, `ActionPayloadResponse<T>`, `ActionFormResponse<TSchema>`,
  `ActionFormPayloadResponse<TSchema, TPayload>`, `FormFields<TSchema>`, `RESPONSE_CODE`
