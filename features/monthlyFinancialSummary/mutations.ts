import { requireAuth } from '@/lib/auth/require-auth';
import { notion } from '@/lib/notion/client';
import { InputMonthlyFinancialSummaryPayload } from './types';

export async function createMonthlyFinancialSummary(
  input: InputMonthlyFinancialSummaryPayload,
) {
  await requireAuth();

  const dataSourceId = process.env.NOTION_MONTHLY_SUMMARY_DATA_SOURCE_ID;
  if (!dataSourceId) {
    throw new Error(
      'Monthly Financial Summary: Data Source ID is not configured.',
    );
  }

  const newPage = await notion.pages.create({
    parent: {
      type: 'data_source_id',
      data_source_id: dataSourceId,
    },

    properties: {
      Month: {
        title: [
          {
            type: 'text',
            text: {
              content: input.Month,
            },
          },
        ],
      },
    },
  });

  return newPage.id;
}
