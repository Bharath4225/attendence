import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import Overview from '@/components/dashboard/overview';
import AttendanceChart from '@/components/dashboard/attendance-chart';
import StudentTable from '@/components/dashboard/student-table';
import { students } from '@/lib/data';
import type { StudentWithStats } from '@/lib/types';

export default function DashboardPage() {
  const studentsWithStats: StudentWithStats[] = students.map((student) => {
    const presentDays = student.attendance.filter(
      (a) => a.status === 'present'
    ).length;
    const attendancePercentage = Math.round(
      (presentDays / student.totalWorkingDays) * 100
    );
    const absentDays = student.totalWorkingDays - presentDays;

    return {
      ...student,
      presentDays,
      absentDays,
      attendancePercentage,
    };
  });

  const totalPresent = studentsWithStats.reduce(
    (sum, s) => sum + s.presentDays,
    0
  );
  const totalWorkingDaysAllStudents = studentsWithStats.reduce(
    (sum, s) => sum + s.totalWorkingDays,
    0
  );
  const totalAbsent = totalWorkingDaysAllStudents - totalPresent;

  const chartData = [
    { name: 'Present', value: totalPresent, fill: 'var(--color-present)' },
    { name: 'Absent', value: totalAbsent, fill: 'var(--color-absent)' },
  ];

  const classStats = {
    totalStudents: students.length,
    averageAttendance: Math.round(
      (totalPresent / totalWorkingDaysAllStudents) * 100
    ),
    consistentStudents: studentsWithStats.filter(
      (s) => s.attendancePercentage >= 95
    ).length,
    atRiskStudents: studentsWithStats.filter((s) => s.attendancePercentage < 70)
      .length,
  };

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight font-headline">
          Class Overview
        </h2>
        <div className="flex items-center space-x-2">
          <Button>
            <Download className="mr-2" />
            Download Report
          </Button>
        </div>
      </div>
      <div className="space-y-4">
        <Overview stats={classStats} />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          <div className="col-span-4 lg:col-span-4">
            <StudentTable students={studentsWithStats} />
          </div>
          <div className="col-span-4 lg:col-span-3">
            <AttendanceChart data={chartData} />
          </div>
        </div>
      </div>
    </div>
  );
}
