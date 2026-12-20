/** Empty session, for tests that must start logged out. */
export const LOGGED_OUT_STATE = { cookies: [], origins: [] };

/** Option set per Playwright project: which user the tests run as. */
export type WorkerOptions = {
  username: string;
};
