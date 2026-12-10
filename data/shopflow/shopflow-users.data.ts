import { env } from '../../config/env';

/**
 * ShopFlow test users. Credentials come from the environment (`config/env.ts`),
 * never from literals in specs.
 */
export const SHOPFLOW_USERS = {
  standard: {
    username: env.SHOPFLOW_USERNAME,
    password: env.SHOPFLOW_PASSWORD,
  },
} as const;
