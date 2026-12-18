import { describe, expect, it } from "vitest";
import { z } from "zod";
import { err, errForm, errPayload, ok, okPayload } from "../index";

describe("ok / okPayload", () => {
	it("builds a success response", () => {
		expect(ok("Saved")).toEqual({ ok: true, message: "Saved" });
	});

	it("builds a success response carrying a payload", () => {
		expect(okPayload("Found", { id: 1 })).toEqual({ ok: true, message: "Found", payload: { id: 1 } });
	});
});

describe("err / errPayload", () => {
	it("builds an error response with a code", () => {
		expect(err("Nope", "NOT_FOUND")).toEqual({ ok: false, message: "Nope", code: "NOT_FOUND" });
	});

	it("leaves the code undefined when none is given", () => {
		expect(err("Nope").code).toBeUndefined();
	});

	it("carries a typed payload for CONFIRM-style errors", () => {
		const res = errPayload("Dates clash", { offers: ["a"] }, "CONFIRM");
		expect(res).toEqual({ ok: false, message: "Dates clash", code: "CONFIRM", payload: { offers: ["a"] } });
	});
});

describe("errForm", () => {
	const schema = z.object({
		name: z.string().min(2, "Name too short"),
		email: z.string().email("Bad email"),
		age: z.number().min(18, "Too young"),
	});

	it("maps each Zod issue to its field", () => {
		const parsed = schema.safeParse({ name: "a", email: "nope", age: 30 });
		if (parsed.success) throw new Error("expected validation to fail");

		const res = errForm<typeof schema.shape>("Validation failed", parsed.error, "VALIDATION");

		expect(res.ok).toBe(false);
		expect(res.code).toBe("VALIDATION");
		expect(res.fields).toEqual({ name: "Name too short", email: "Bad email" });
	});

	it("keys nested issues by their first path segment", () => {
		const nested = z.object({ address: z.object({ postcode: z.string().min(5, "Bad postcode") }) });
		const parsed = nested.safeParse({ address: { postcode: "x" } });
		if (parsed.success) throw new Error("expected validation to fail");

		expect(errForm("Invalid", parsed.error).fields).toEqual({ address: "Bad postcode" });
	});

	it("keeps the last message when a field has several issues", () => {
		const s = z.object({ pw: z.string().min(8, "Too short").regex(/\d/, "Needs a digit") });
		const parsed = s.safeParse({ pw: "abc" });
		if (parsed.success) throw new Error("expected validation to fail");

		expect(errForm("Invalid", parsed.error).fields).toEqual({ pw: "Needs a digit" });
	});

	it("returns empty fields when no Zod error is supplied", () => {
		expect(errForm("Something broke")).toEqual({ ok: false, message: "Something broke", fields: {}, code: undefined });
	});
});
