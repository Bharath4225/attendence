export type Student = {
  id: string;
  name: string;
  email: string;
  avatarId: string;
  totalWorkingDays: number;
  attendance: { date: string; status: 'present' | 'absent' }[];
};

export type StudentWithStats = Student & {
  presentDays: number;
  absentDays: number;
  attendancePercentage: number;
};
