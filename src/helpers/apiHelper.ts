import { APIRequestContext, expect } from '@playwright/test';
import Ajv, { JSONSchemaType } from 'ajv';

const ajv = new Ajv({ allErrors: true });

/**
 * ApiHelper — Reusable utilities for API testing with Playwright.
 *
 * Demonstrates:
 * - Typed request wrappers (GET, POST, PUT, DELETE)
 * - JSON schema validation with AJV
 * - Response time assertions
 * - Status code validation patterns
 */
export class ApiHelper {
  constructor(private readonly request: APIRequestContext) {}

  // --- Request Methods ---

  async get<T>(
    url: string,
    options?: { headers?: Record<string, string> }
  ): Promise<{ status: number; body: T; responseTime: number }> {
    const start = Date.now();
    const response = await this.request.get(url, {
      headers: options?.headers,
    });
    const responseTime = Date.now() - start;
    const body = (await response.json()) as T;
    return { status: response.status(), body, responseTime };
  }

  async post<T>(
    url: string,
    data: unknown,
    options?: { headers?: Record<string, string> }
  ): Promise<{ status: number; body: T; responseTime: number }> {
    const start = Date.now();
    const response = await this.request.post(url, {
      data,
      headers: { 'Content-Type': 'application/json', ...options?.headers },
    });
    const responseTime = Date.now() - start;
    const body = (await response.json()) as T;
    return { status: response.status(), body, responseTime };
  }

  async put<T>(
    url: string,
    data: unknown,
    options?: { headers?: Record<string, string> }
  ): Promise<{ status: number; body: T; responseTime: number }> {
    const start = Date.now();
    const response = await this.request.put(url, {
      data,
      headers: { 'Content-Type': 'application/json', ...options?.headers },
    });
    const responseTime = Date.now() - start;
    const body = (await response.json()) as T;
    return { status: response.status(), body, responseTime };
  }

  async delete(
    url: string,
    options?: { headers?: Record<string, string> }
  ): Promise<{ status: number; responseTime: number }> {
    const start = Date.now();
    const response = await this.request.delete(url, {
      headers: options?.headers,
    });
    const responseTime = Date.now() - start;
    return { status: response.status(), responseTime };
  }

  // --- Validation Helpers ---

  /**
   * Validate a response body against a JSON schema.
   * Throws a detailed error if validation fails.
   */
  static validateSchema<T>(data: unknown, schema: JSONSchemaType<T>): void {
    const validate = ajv.compile(schema);
    const valid = validate(data);
    if (!valid) {
      const errors = validate.errors
        ?.map((e) => `${e.instancePath} ${e.message}`)
        .join(', ');
      throw new Error(`Schema validation failed: ${errors}`);
    }
  }

  /** Assert that the response status matches expected */
  static assertStatus(actual: number, expected: number): void {
    expect(actual).toBe(expected);
  }

  /** Assert response time is under a threshold (ms) */
  static assertResponseTime(
    responseTime: number,
    maxMs: number = 2000
  ): void {
    expect(responseTime).toBeLessThan(maxMs);
  }
}
