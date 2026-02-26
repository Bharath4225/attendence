'use client';

import React, { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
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
import { format } from 'date-fns';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import type { AttendanceRecord } from '@/lib/types';
import { Loader } from 'lucide-react';

export default function HistoryPage() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const firestore = useFirestore();

  const selectedDateString = date ? format(date, 'yyyy-MM-dd') : '';

  const absentRecordsQuery = useMemoFirebase(() => {
    if (!firestore || !selectedDateString) return null;
    return query(
      collection(firestore, 'attendance'),
      where('date', '==', selectedDateString),
      where('status', '==', 'absent')
    );
  }, [firestore, selectedDateString]);

  const {
    data: absentRecords,
    isLoading,
    error,
  } = useCollection<AttendanceRecord>(absentRecordsQuery);

  const pageTitle = date ? format(date, 'MMMM d, yyyy') : 'No date selected';

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Select a Date</CardTitle>
            <CardDescription>
              Pick a day to view the attendance report.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <Calendar
              mode="single"
              selected={date}
              onSelect={setDate}
              className="rounded-md border"
              disabled={(date) =>
                date > new Date() || date < new Date('2020-01-01')
              }
            />
          </CardContent>
        </Card>
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Absent Students</CardTitle>
            <CardDescription>
              List of students marked absent on {pageTitle}.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading && (
              <div className="flex justify-center items-center h-48">
                <Loader className="animate-spin text-primary" />
              </div>
            )}
            {error && (
              <div className="flex justify-center items-center h-48 text-destructive">
                Could not load attendance data.
              </div>
            )}
            {!isLoading && !error && (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead className="text-right">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {absentRecords && absentRecords.length > 0 ? (
                    absentRecords.map((record) => (
                      <TableRow key={record.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar>
                              <AvatarFallback>
                                {record.studentName.charAt(0)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="font-medium">
                                {record.studentName}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <Badge variant="destructive">Absent</Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={2} className="h-24 text-center">
                        {date
                          ? 'No students were absent on this day.'
                          : 'Please select a date.'}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
