import z from "zod";
import { ActionPayloadResponse, FormFields, FormResponseError, RESPONSE_CODE, ResponseError, ResponseErrorPayload, ResponseSuccess } from "./types/ActionResponse";

export const ok = (message: string): ResponseSuccess => ({ ok: true, message });
export const okPayload = <T>(message: string, payload: T): ActionPayloadResponse<T> => ({ ok: true, message, payload });
export const err = (message: string, code?: RESPONSE_CODE): ResponseError => ({ ok: false, message, code });
export const errPayload = <T>(message: string, payload: T, code?: RESPONSE_CODE): ResponseErrorPayload<T> => ({ ok: false, message, code, payload });

export const errForm = <T extends z.ZodRawShape>(message: string, error?: z.ZodError, code?: RESPONSE_CODE): FormResponseError<T> => ({
	ok: false,
	message,
	fields: error ? (Object.fromEntries(error.issues.map((issue) => [issue.path[0], issue.message])) as FormFields<T>) : {},
	code,
});
