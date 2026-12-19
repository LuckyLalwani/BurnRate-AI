import { expect, test } from 'vitest';
import { importUsageCsv } from '@/lib/usage-csv';

const header = 'model,provider,request_count,input_tokens,output_tokens';
test('CSV imports totals as per-request averages and flags assumptions for review', () => {
  const [line] = importUsageCsv(`${header}\r\n"gpt-6.3-astra",openai,100,50000,20000\r\n`);
  expect(line).toMatchObject({ provider: 'openai', modelId: 'gpt-6.3-astra', requestsPerMonth: '100', averageInputTokensPerRequest: '500', averageOutputTokensPerRequest: '200', confirmed: false });
  expect(line.inferredFields).toContain('taskType');
});

test.each(['unknown,openai,10,10,10', 'gpt-6.3-astra,openai,0,10,10', 'gpt-6.3-astra,openai,10,-1,5', 'gpt-6.3-astra,openai,10,1,2,3'])('CSV rejects invalid or unknown rows: %s', row => {
  expect(() => importUsageCsv(`${header}\n${row}`)).toThrow(/CSV row 2/);
});

test('CSV rejects missing headings and malformed quotes', () => {
  expect(() => importUsageCsv('model,tokens\ngpt-6-luna,100')).toThrow(/requires/);
  expect(() => importUsageCsv(`${header}\n"unclosed`)).toThrow(/unclosed/);
});
