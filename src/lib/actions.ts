'use server'

import { generateAttendanceSummary, type AttendanceSummaryInput } from '@/ai/flows/generate-attendance-summary'

export async function getAttendanceSummaryAction(input: AttendanceSummaryInput) {
  try {
    // Simulate a short delay for a better user experience
    await new Promise(resolve => setTimeout(resolve, 1000));
    const result = await generateAttendanceSummary(input);
    return { success: true, summary: result.summary };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to generate summary.' };
  }
}
