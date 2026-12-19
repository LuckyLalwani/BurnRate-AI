import 'server-only';
import { serverEnvSchema } from './env';

export function reportUrl(id: string) {
  const { APP_URL } = serverEnvSchema.pick({ APP_URL: true }).parse(process.env);
  return new URL('/report/' + id, APP_URL).toString();
}
