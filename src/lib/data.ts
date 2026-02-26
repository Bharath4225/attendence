import type { Student } from './types';

function generateAttendance(present: number, absent: number): { date: string, status: 'present' | 'absent' }[] {
  const attendance: { date: string, status: 'present' | 'absent' }[] = [];
  const today = new Date();
  let presentCount = 0;
  let absentCount = 0;

  for (let i = 0; i < (present + absent); i++) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    const dateString = date.toISOString().split('T')[0];

    if (presentCount < present) {
      attendance.push({ date: dateString, status: 'present' });
      presentCount++;
    } else if (absentCount < absent) {
      attendance.push({ date: dateString, status: 'absent' });
      absentCount++;
    }
  }
  return attendance.reverse();
}

export const students: Student[] = [
  {
    id: 'STU-001',
    name: 'Olivia Martin',
    email: 'olivia.martin@example.com',
    avatarId: 'student-avatar-1',
    totalWorkingDays: 20,
    attendance: generateAttendance(19, 1),
  },
  {
    id: 'STU-002',
    name: 'Jackson Lee',
    email: 'jackson.lee@example.com',
    avatarId: 'student-avatar-2',
    totalWorkingDays: 20,
    attendance: generateAttendance(18, 2),
  },
  {
    id: 'STU-003',
    name: 'Isabella Nguyen',
    email: 'isabella.nguyen@example.com',
    avatarId: 'student-avatar-3',
    totalWorkingDays: 20,
    attendance: generateAttendance(13, 7),
  },
  {
    id: 'STU-004',
    name: 'William Kim',
    email: 'william.kim@example.com',
    avatarId: 'student-avatar-4',
    totalWorkingDays: 20,
    attendance: generateAttendance(20, 0),
  },
  {
    id: 'STU-005',
    name: 'Sophia Patel',
    email: 'sophia.patel@example.com',
    avatarId: 'student-avatar-5',
    totalWorkingDays: 20,
    attendance: generateAttendance(16, 4),
  },
  {
    id: 'STU-006',
    name: 'Noah Garcia',
    email: 'noah.garcia@example.com',
    avatarId: 'student-avatar-6',
    totalWorkingDays: 20,
    attendance: generateAttendance(10, 10),
  },
  {
    id: 'STU-007',
    name: 'Ava Johnson',
    email: 'ava.johnson@example.com',
    avatarId: 'student-avatar-7',
    totalWorkingDays: 20,
    attendance: generateAttendance(19, 1),
  },
  {
    id: 'STU-008',
    name: 'Liam Smith',
    email: 'liam.smith@example.com',
    avatarId: 'student-avatar-8',
    totalWorkingDays: 20,
    attendance: generateAttendance(15, 5),
  },
];
