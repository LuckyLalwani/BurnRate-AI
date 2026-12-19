import 'server-only';
import { Resend } from 'resend';
import { serverEnvSchema } from './env';

export async function sendReportEmail(email: string, url: string, id: string) {
  const env = serverEnvSchema.pick({ RESEND_API_KEY: true, RESEND_FROM_EMAIL: true }).parse(process.env);
  const resend = new Resend(env.RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from: env.RESEND_FROM_EMAIL, to: email, subject: 'Your BurnRate by Meterline savings report',
    text: 'Your LLM cost savings report is ready. Open or share it here: ' + url,
  }, { idempotencyKey: 'report/' + id });
  if (error) throw new Error('Report email failed');
}
