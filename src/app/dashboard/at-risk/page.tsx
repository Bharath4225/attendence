'use client';

import { useMemo } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { Student, AttendanceRecord, StudentWithStats } from '@/lib/types';
import { Loader, AlertTriangle } from 'lucide-react';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

export default function AtRiskPage() {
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

    const uniqueDays = [...new Set(attendanceRecords.map(rec => rec.date))].length;

    return students.map((student) => {
      const studentAttendance = attendanceRecords.filter(
        (a) => a.studentId === student.id
      );
      const presentDays = new Set(
        studentAttendance
          .filter((a) => a.status === 'present')
          .map((r) => r.date)
      ).size;
      
      // Consider total unique days records were taken for attendance percentage
      const totalWorkingDays = uniqueDays > 0 ? uniqueDays : new Set(studentAttendance.map(rec => rec.date)).size;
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
        totalWorkingDays,
      };
    });
  }, [students, attendanceRecords]);

  const atRiskStudents = useMemo(() => {
    return studentsWithStats.filter(
      (student) => student.attendancePercentage < 75
    ).sort((a, b) => a.attendancePercentage - b.attendancePercentage);
  }, [studentsWithStats]);

  const isLoading = studentsLoading || attendanceLoading;

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="text-destructive" />
            At-Risk Students
          </CardTitle>
          <CardDescription>
            Students with an attendance percentage below 75%. These students may need support.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[calc(100vh-20rem)]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead className="text-right">Attendance Percentage</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={2} className="h-48 text-center">
                      <Loader className="mx-auto animate-spin text-primary" />
                    </TableCell>
                  </TableRow>
                ) : atRiskStudents.length > 0 ? (
                  atRiskStudents.map((student) => (
                    <TableRow key={student.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar>
                            <AvatarFallback>
                              {student.name.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">{student.name}</div>
                            <div className="text-sm text-muted-foreground">
                              {student.email}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant="destructive">
                          {student.attendancePercentage}%
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={2} className="h-48 text-center">
                      No students are currently at risk.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
            <ScrollBar />
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
