const LOCAL_TEST_CONFIRMATION = 'LOCAL_NF04_TEST';
const SHARED_TEST_CONFIRMATION = 'DESTROY_ISOLATED_FOUNDERS_TEST_DATABASE';

export function assertFounderTestTarget(
  connectionString: string,
  environment: NodeJS.ProcessEnv = process.env,
): void {
  const target = new URL(connectionString);
  const database = target.pathname.slice(1);
  const local =
    ['127.0.0.1', 'localhost'].includes(target.hostname) &&
    target.port === '55441' &&
    database === 'nf04_test';

  if (local) {
    if (
      environment.FOUNDERS_TEST_DATABASE_CONFIRMATION &&
      environment.FOUNDERS_TEST_DATABASE_CONFIRMATION !== LOCAL_TEST_CONFIRMATION
    ) {
      throw new Error('Invalid local Founder test confirmation');
    }
    return;
  }

  if (
    !environment.PILOT_ENVIRONMENT_ID ||
    environment.FOUNDERS_TEST_DATABASE_CONFIRMATION !== SHARED_TEST_CONFIRMATION ||
    !database.endsWith('_founders_test') ||
    database.length <= '_founders_test'.length
  ) {
    throw new Error(
      'Unsafe Founder test target: use an explicitly confirmed isolated *_founders_test database',
    );
  }
}
