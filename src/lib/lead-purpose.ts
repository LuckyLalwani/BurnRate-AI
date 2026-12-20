import { z } from 'zod/mini';

export const leadPurposes = ['report_email', 'meterline', 'price_alert'] as const;
export type LeadPurpose = (typeof leadPurposes)[number];
export const spendBands = ['Under $50', '$50–$999', '$1,000–$4,999', '$5,000–$19,999', '$20,000+'] as const;

export const reportIdSchema = z.uuid();
export const reportResponseSchema = z.object({ id: reportIdSchema, url: z.url({ protocol: /^https?$/ }), emailSent: z.boolean() });

export function eligiblePurpose(purpose: LeadPurpose, savings: number, providerSavings: number) {
  return purpose === 'report_email' || (purpose === 'meterline' && savings > 1000)
    || (purpose === 'price_alert' && (savings < 50 || providerSavings <= 0));
}
