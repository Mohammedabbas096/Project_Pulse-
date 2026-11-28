import { NextResponse } from 'next/server';

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

export function isValidId(id: unknown): id is string {
  return typeof id === 'string' && id.trim().length > 0 && id.trim().length <= 128;
}

export function sanitizeString(
  value: unknown,
  fieldName: string,
  options: { required?: boolean; maxLength?: number } = {}
): string | undefined {
  const { required = false, maxLength = 2000 } = options;

  if (value === undefined || value === null || value === '') {
    if (required) {
      throw new ValidationError(`${fieldName} is required.`);
    }
    return undefined;
  }

  if (typeof value !== 'string') {
    throw new ValidationError(`${fieldName} must be a string.`);
  }

  const trimmed = value.trim();
  if (required && trimmed.length === 0) {
    throw new ValidationError(`${fieldName} cannot be empty.`);
  }

  if (trimmed.length > maxLength) {
    throw new ValidationError(`${fieldName} must not exceed ${maxLength} characters.`);
  }

  return trimmed;
}

export function parseOptionalDate(value: unknown, fieldName: string): Date | undefined {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }

  if (typeof value !== 'string' && !(value instanceof Date)) {
    throw new ValidationError(`${fieldName} must be a valid date.`);
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    throw new ValidationError(`${fieldName} is not a valid date.`);
  }

  return parsed;
}

export function validateEnum(
  value: unknown,
  allowed: readonly string[],
  fieldName: string,
  fallback?: string
): string {
  if (value === undefined || value === null || value === '') {
    if (fallback !== undefined) return fallback;
    throw new ValidationError(`${fieldName} is required.`);
  }

  if (typeof value !== 'string' || !allowed.includes(value)) {
    throw new ValidationError(`${fieldName} must be one of: ${allowed.join(', ')}.`);
  }

  return value;
}

export function safeErrorResponse(err: unknown, context: string) {
  if (err instanceof ValidationError) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }

  console.error(`[API:${context}]`, err);
  return NextResponse.json(
    { error: 'An internal server error occurred. Please try again later.' },
    { status: 500 }
  );
}
