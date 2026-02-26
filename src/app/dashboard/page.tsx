'use client';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import Overview from '@/components/dashboard/overview';
import AttendanceChart from '@/components/dashboard/attendance-chart';
import StudentTable from '@/components/dashboard/student-table';
import type { Student, AttendanceRecord, StudentWithStats } from '@/lib/types';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { useMemo } from 'react';

export default function DashboardPage() {
  const firestore = useFirestore();

  const studentsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'students');
  }, [firestore]);

  const attendanceQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'attendance');
  }, [firestore]);

  const { data: students, isLoading: studentsLoading } =
    useCollection<Student>(studentsQuery);
  const { data: attendanceRecords, isLoading: attendanceLoading } =
    useCollection<AttendanceRecord>(attendanceQuery);

  const studentsWithStats: StudentWithStats[] = useMemo(() => {
    if (!students || !attendanceRecords) return [];

    // Calculate the total number of unique days that attendance has been recorded across the entire class.
    const uniqueDays = [...new Set(attendanceRecords.map(rec => rec.date))].length;

    return students.map((student) => {
      const studentAttendance = attendanceRecords.filter(
        (a) => a.studentId === student.id
      );
      
      // Count unique present days to avoid inflation from duplicate records.
      const presentDays = new Set(
        studentAttendance
          .filter((a) => a.status === 'present')
          .map((r) => r.date)
      ).size;

      // Use the class-wide unique days for a more accurate percentage.
      // If a student was added recently, their percentage won't be unfairly skewed.
      const totalWorkingDays = uniqueDays > 0 ? uniqueDays : new Set(studentAttendance.map(r => r.date)).size;
      const absentDays = totalWorkingDays - presentDays;


      const attendancePercentage =
        totalWorkingDays > 0
          ? Math.round((presentDays / totalWorkingDays) * 100)
          : 0;

      return {
        ...student,
        presentDays,
        absentDays,
        attendancePercentage,
        totalWorkingDays, // This now reflects class-wide days
      };
    });
  }, [students, attendanceRecords]);

  const { classStats, chartData } = useMemo(() => {
    if (!studentsWithStats || studentsWithStats.length === 0) {
      return {
        classStats: {
          totalStudents: students?.length || 0,
          averageAttendance: 0,
          consistentStudents: 0,
          atRiskStudents: 0,
        },
        chartData: [],
      };
    }

    const totalPresent = studentsWithStats.reduce(
      (sum, s) => sum + s.presentDays,
      0
    );
    // Sum of total working days for each student
    const totalPossibleAttendanceSlots = studentsWithStats.reduce(
        (sum, s) => sum + s.totalWorkingDays,
        0
    );

    const totalAbsent = totalPossibleAttendanceSlots - totalPresent;

    const classStats = {
      totalStudents: studentsWithStats.length,
      averageAttendance:
        totalPossibleAttendanceSlots > 0
          ? Math.round((totalPresent / totalPossibleAttendanceSlots) * 100)
          : 0,
      consistentStudents: studentsWithStats.filter(
        (s) => s.attendancePercentage >= 95
      ).length,
      atRiskStudents: studentsWithStats.filter(
        (s) => s.attendancePercentage < 75
      ).length,
    };

    const chartData = [
      { name: 'Present', value: totalPresent, fill: 'hsl(var(--primary))' },
      { name: 'Absent', value: totalAbsent, fill: 'hsl(var(--destructive))' },
    ];

    return { classStats, chartData };
  }, [students, studentsWithStats]);

  const isLoading = studentsLoading || attendanceLoading;

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight font-headline">
          Class Overview
        </h2>
        <div className="flex items-center space-x-2">
          <Button disabled>
            <Download className="mr-2" />
            Download Report
          </Button>
        </div>
      </div>
      <div className="space-y-4">
        <Overview stats={classStats} />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          <div className="col-span-4 lg:col-span-4">
            <StudentTable students={studentsWithStats} isLoading={isLoading} />
          </div>
          <div className="col-span-4 lg:col-span-3">
            <AttendanceChart data={chartData} />
          </div>
        </div>
      </div>
    </div>
  );
}
