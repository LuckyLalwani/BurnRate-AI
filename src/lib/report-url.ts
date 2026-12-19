import 'server-only';
import { serverEnvSchema, deploymentEnv } from './env';

export function reportUrl(id: string) {
  const { APP_URL } = serverEnvSchema.pick({ APP_URL: true }).parse(deploymentEnv());
  return new URL('/report/' + id, APP_URL).toString();
}
