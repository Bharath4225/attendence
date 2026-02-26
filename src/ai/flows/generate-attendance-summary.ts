'use server';
/**
 * @fileOverview A Genkit flow for generating AI-powered attendance summaries for students.
 *
 * - generateAttendanceSummary - A function that generates a concise attendance summary for a student.
 * - AttendanceSummaryInput - The input type for the generateAttendanceSummary function.
 * - AttendanceSummaryOutput - The return type for the generateAttendanceSummary function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AttendanceSummaryInputSchema = z.object({
  studentName: z.string().describe('The name of the student.'),
  totalPresentDays: z.number().describe('The total number of days the student was present.'),
  totalAbsentDays: z.number().describe('The total number of days the student was absent.'),
  totalWorkingDays: z.number().describe('The total number of working days in the period.'),
  period: z.string().describe('The period for which the attendance is being summarized (e.g., "this month", "last semester").'),
});
export type AttendanceSummaryInput = z.infer<typeof AttendanceSummaryInputSchema>;

const AttendanceSummaryOutputSchema = z.object({
  summary: z.string().describe('A concise, natural language summary of the student\'s attendance.'),
});
export type AttendanceSummaryOutput = z.infer<typeof AttendanceSummaryOutputSchema>;

/**
 * Generates an AI-powered smart summary of a student's attendance.
 * @param input - The attendance data for the student.
 * @returns A concise, natural language summary of the student's attendance.
 */
export async function generateAttendanceSummary(
  input: AttendanceSummaryInput
): Promise<AttendanceSummaryOutput> {
  return generateAttendanceSummaryFlow(input);
}

const attendanceSummaryPrompt = ai.definePrompt({
  name: 'attendanceSummaryPrompt',
  input: {schema: AttendanceSummaryInputSchema},
  output: {schema: AttendanceSummaryOutputSchema},
  prompt: `You are an AI assistant specialized in summarizing student attendance.
Given the following attendance data for a student, generate a concise, natural language summary of their attendance for the specified period.
The summary should be similar to "This student attended X% of classes Y." where X is the attendance percentage and Y is the period.

Calculate the attendance percentage as (Total Present Days / Total Working Days) * 100. Round to the nearest whole number.

If the student has an attendance percentage below 70%, mention that it is low and indicates a potential risk.
If the student has an attendance percentage above 95%, mention that it is high and indicates consistent performance.

Student Name: {{{studentName}}}
Total Present Days: {{{totalPresentDays}}}
Total Absent Days: {{{totalAbsentDays}}}
Total Working Days: {{{totalWorkingDays}}}
Period: {{{period}}}

Provide only the summary string in JSON format.

Example Output:
"This student attended 85% of classes this month."
"Alice attended 98% of classes this semester, showing consistent performance."
"Bob attended 65% of classes last month, which is low and indicates a potential risk."`,
});

const generateAttendanceSummaryFlow = ai.defineFlow(
  {
    name: 'generateAttendanceSummaryFlow',
    inputSchema: AttendanceSummaryInputSchema,
    outputSchema: AttendanceSummaryOutputSchema,
  },
  async input => {
    const {output} = await attendanceSummaryPrompt(input);
    if (!output) {
      throw new Error('Failed to generate attendance summary.');
    }
    return output;
  }
);
