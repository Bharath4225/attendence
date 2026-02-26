import type { Timestamp } from "firebase/firestore";

// Represents a student document in Firestore
export type Student = {
  id: string; // Document ID
  name: string;
  email: string;
  createdAt: Timestamp;
};

// Represents an attendance record document in Firestore
export type AttendanceRecord = {
    id: string; // Document ID
    studentId: string;
    studentName: string;
    date: string; // YYYY-MM-DD
    status: 'present' | 'absent';
};

// A client-side type that combines a student with their calculated stats
export type StudentWithStats = Student & {
  presentDays: number;
  absentDays: number;
  attendancePercentage: number;
  totalWorkingDays: number;
};
