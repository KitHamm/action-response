import z from "zod";

export type RESPONSE_CODE = "NOT_FOUND" | "SERVER" | "NOT_AUTHORIZED" | "VALIDATION" | "CONFLICT" | "FORBIDDEN" | "EXPIRED" | "CONFIRM";

// Standard
export type ResponseSuccess = { ok: true; message: string };
export type ResponseError = { ok: false; message: string; code?: RESPONSE_CODE };
export type ActionResponse = ResponseSuccess | ResponseError;

// Payload
export type ActionPayloadResponse<T> = { ok: true; message: string; payload: T } | ResponseError;

// Error with structured data (e.g. code "CONFIRM": client renders the payload and re-submits)
export type ResponseErrorPayload<T> = ResponseError & { payload: T };
export type ActionConfirmResponse<TPayload> = ResponseSuccess | ResponseErrorPayload<TPayload>;

// Form
export type FormFields<T extends z.ZodRawShape> = Partial<Record<keyof z.infer<z.ZodObject<T>>, string>>;
export type FormResponseError<T extends z.ZodRawShape> = {
	ok: false;
	message: string;
	fields?: FormFields<T>;
	code?: RESPONSE_CODE;
};
export type ActionFormResponse<T extends z.ZodRawShape> = ResponseSuccess | FormResponseError<T>;
export type ActionFormPayloadResponse<TSchema extends z.ZodRawShape, TPayload> =
	| { ok: true; message: string; payload: TPayload }
	| FormResponseError<TSchema>;
