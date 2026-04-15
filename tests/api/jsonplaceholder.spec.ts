import { test, expect } from '@playwright/test';
import { ApiHelper } from '../../src/helpers/apiHelper';
import { JSONSchemaType } from 'ajv';

/**
 * API Test Suite — JSONPlaceholder
 *
 * Demonstrates API testing capabilities using Playwright's built-in
 * request context against the JSONPlaceholder public REST API.
 *
 * Covers:
 * - CRUD operations (GET, POST, PUT, DELETE)
 * - JSON schema validation with AJV
 * - Response time assertions
 * - Negative testing (404s, invalid payloads)
 * - Data-driven testing patterns
 */

const BASE_URL = 'https://jsonplaceholder.typicode.com';

// --- Schema Definitions ---

interface Post {
  userId: number;
  id: number;
  title: string;
  body: string;
}

interface User {
  id: number;
  name: string;
  username: string;
  email: string;
  address: {
    street: string;
    suite: string;
    city: string;
    zipcode: string;
    geo: { lat: string; lng: string };
  };
  phone: string;
  website: string;
  company: {
    name: string;
    catchPhrase: string;
    bs: string;
  };
}

const postSchema: JSONSchemaType<Post> = {
  type: 'object',
  properties: {
    userId: { type: 'number' },
    id: { type: 'number' },
    title: { type: 'string' },
    body: { type: 'string' },
  },
  required: ['userId', 'id', 'title', 'body'],
  additionalProperties: false,
};

const postArraySchema: JSONSchemaType<Post[]> = {
  type: 'array',
  items: postSchema,
};

test.describe('JSONPlaceholder API Tests', () => {
  let api: ApiHelper;

  test.beforeEach(async ({ request }) => {
    api = new ApiHelper(request);
  });

  test.describe('GET /posts', () => {
    test('should return all posts with valid schema', async () => {
      const { status, body, responseTime } = await api.get<Post[]>(
        `${BASE_URL}/posts`
      );

      ApiHelper.assertStatus(status, 200);
      ApiHelper.assertResponseTime(responseTime, 5000);
      expect(body).toHaveLength(100);
      ApiHelper.validateSchema(body, postArraySchema);
    });

    test('should return a single post by ID', async () => {
      const { status, body } = await api.get<Post>(
        `${BASE_URL}/posts/1`
      );

      ApiHelper.assertStatus(status, 200);
      expect(body.id).toBe(1);
      expect(body.userId).toBeDefined();
      expect(body.title).toBeTruthy();
      expect(body.body).toBeTruthy();
      ApiHelper.validateSchema(body, postSchema);
    });

    test('should return 404 for non-existent post', async () => {
      const { status } = await api.get(`${BASE_URL}/posts/99999`);
      ApiHelper.assertStatus(status, 404);
    });

    test('should filter posts by userId query param', async () => {
      const { status, body } = await api.get<Post[]>(
        `${BASE_URL}/posts?userId=1`
      );

      ApiHelper.assertStatus(status, 200);
      expect(body.length).toBeGreaterThan(0);
      body.forEach((post) => {
        expect(post.userId).toBe(1);
      });
    });
  });

  test.describe('POST /posts', () => {
    test('should create a new post', async () => {
      const newPost = {
        title: 'Test Post Title',
        body: 'This is the body of the test post.',
        userId: 1,
      };

      const { status, body } = await api.post<Post>(
        `${BASE_URL}/posts`,
        newPost
      );

      ApiHelper.assertStatus(status, 201);
      expect(body.id).toBeDefined();
      expect(body.title).toBe(newPost.title);
      expect(body.body).toBe(newPost.body);
      expect(body.userId).toBe(newPost.userId);
    });

    test('should handle post creation with minimal data', async () => {
      const { status, body } = await api.post<Post>(
        `${BASE_URL}/posts`,
        { title: 'Minimal Post' }
      );

      ApiHelper.assertStatus(status, 201);
      expect(body.id).toBeDefined();
    });
  });

  test.describe('PUT /posts', () => {
    test('should update an existing post', async () => {
      const updatedPost = {
        id: 1,
        title: 'Updated Title',
        body: 'Updated body content.',
        userId: 1,
      };

      const { status, body } = await api.put<Post>(
        `${BASE_URL}/posts/1`,
        updatedPost
      );

      ApiHelper.assertStatus(status, 200);
      expect(body.title).toBe(updatedPost.title);
      expect(body.body).toBe(updatedPost.body);
    });
  });

  test.describe('DELETE /posts', () => {
    test('should delete a post', async () => {
      const { status } = await api.delete(`${BASE_URL}/posts/1`);
      ApiHelper.assertStatus(status, 200);
    });
  });

  test.describe('Response Time Performance', () => {
    test('should return posts list within 3 seconds', async () => {
      const { responseTime } = await api.get(`${BASE_URL}/posts`);
      ApiHelper.assertResponseTime(responseTime, 3000);
    });

    test('should return single post within 2 seconds', async () => {
      const { responseTime } = await api.get(`${BASE_URL}/posts/1`);
      ApiHelper.assertResponseTime(responseTime, 2000);
    });
  });

  test.describe('Data-Driven Tests', () => {
    const postIds = [1, 5, 10, 50, 100];

    for (const id of postIds) {
      test(`should return valid post for ID ${id}`, async () => {
        const { status, body } = await api.get<Post>(
          `${BASE_URL}/posts/${id}`
        );

        ApiHelper.assertStatus(status, 200);
        expect(body.id).toBe(id);
        ApiHelper.validateSchema(body, postSchema);
      });
    }
  });

  test.describe('GET /users (Schema Validation)', () => {
    test('should return users with correct structure', async () => {
      const { status, body } = await api.get<User[]>(
        `${BASE_URL}/users`
      );

      ApiHelper.assertStatus(status, 200);
      expect(body).toHaveLength(10);

      // Validate first user has all expected fields
      const user = body[0];
      expect(user.id).toBeDefined();
      expect(user.name).toBeTruthy();
      expect(user.username).toBeTruthy();
      expect(user.email).toContain('@');
      expect(user.address).toBeDefined();
      expect(user.address.geo).toBeDefined();
      expect(user.company).toBeDefined();
    });
  });
});
