import { faker } from '@faker-js/faker';
import type { CreateUserPayload } from '../../api/clients/example.client';

/**
 * Faker-based synthetic data builders. Specs never inline raw literals —
 * they pull from here (framework-guidelines principle i: no real
 * user/PII data).
 */

export function buildUserPayload(overrides: Partial<CreateUserPayload> = {}): CreateUserPayload {
  return {
    name: faker.person.fullName(),
    email: faker.internet.email(),
    ...overrides,
  };
}

/** Random credentials that belong to no real user, e.g. for rejected-login tests. */
export interface LoginCredentials {
  username: string;
  password: string;
}

export function buildLoginCredentials(overrides: Partial<LoginCredentials> = {}): LoginCredentials {
  return {
    username: faker.internet.username(),
    password: faker.internet.password({ length: 12 }),
    ...overrides,
  };
}
