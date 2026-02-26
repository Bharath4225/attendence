'use client';

import * as React from 'react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  MoreHorizontal,
  PlusCircle,
  Award,
  AlertTriangle,
  Sparkles,
  Trash,
  Loader,
} from 'lucide-react';
import { format } from 'date-fns';
import { collection, serverTimestamp, writeBatch, doc } from 'firebase/firestore';
import type { StudentWithStats } from '@/lib/types';
import { getAttendanceSummaryAction } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import {
  useFirestore,
  addDocumentNonBlocking,
  deleteDocumentNonBlocking,
} from '@/firebase';

type StudentTableProps = {
  students: StudentWithStats[];
  isLoading: boolean;
};

type AttendanceState = {
  [studentId: string]: 'present' | 'absent' | 'unmarked';
};

const addStudentSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  email: z.string().email({ message: 'Please enter a valid email.' }),
});

function AddStudentDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const firestore = useFirestore();
  const { toast } = useToast();
  const form = useForm<z.infer<typeof addStudentSchema>>({
    resolver: zodResolver(addStudentSchema),
    defaultValues: { name: '', email: '' },
  });

  async function onSubmit(values: z.infer<typeof addStudentSchema>) {
    if (!firestore) return;

    const studentCollection = collection(firestore, 'students');
    addDocumentNonBlocking(studentCollection, {
      ...values,
      createdAt: serverTimestamp(),
    });

    toast({
      title: 'Student Added',
      description: `${values.name} has been added.`,
    });
    form.reset();
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Student</DialogTitle>
          <DialogDescription>
            Enter the details for the new student.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="grid gap-4 py-4"
          >
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem className="grid grid-cols-4 items-center gap-4">
                  <FormLabel className="text-right">Name</FormLabel>
                  <FormControl>
                    <Input {...field} className="col-span-3" />
                  </FormControl>
                  <FormMessage className="col-span-4 col-start-2" />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem className="grid grid-cols-4 items-center gap-4">
                  <FormLabel className="text-right">Email</FormLabel>
                  <FormControl>
                    <Input {...field} className="col-span-3" />
                  </FormControl>
                  <FormMessage className="col-span-4 col-start-2" />
                </FormItem>
              )}
            />
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </DialogClose>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting && (
                  <Loader className="mr-2 animate-spin" />
                )}
                Add Student
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

function AiSummaryDialog({
  student,
  open,
  onOpenChange,
}: {
  student: StudentWithStats;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [summary, setSummary] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    if (open) {
      setLoading(true);
      setError('');
      setSummary('');
      getAttendanceSummaryAction({
        studentName: student.name,
        totalPresentDays: student.presentDays,
        totalAbsentDays: student.absentDays,
        totalWorkingDays: student.totalWorkingDays,
        period: 'the recorded period',
      })
        .then((result) => {
          if (result.success) {
            setSummary(result.summary);
          } else {
            setError(result.error || 'An unknown error occurred.');
          }
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [open, student]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="text-primary" />
            AI Attendance Summary
          </DialogTitle>
          <DialogDescription>For {student.name}</DialogDescription>
        </DialogHeader>
        <div className="py-4 min-h-[100px] flex items-center justify-center">
          {loading && <Loader className="animate-spin text-primary" />}
          {error && <p className="text-destructive text-center">{error}</p>}
          {summary && <p className="text-center text-lg font-medium">{summary}</p>}
        </div>
        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function StudentTable({ students, isLoading }: StudentTableProps) {
  const [isAddStudentOpen, setIsAddStudentOpen] = React.useState(false);
  const [attendance, setAttendance] = React.useState<AttendanceState>({});
  const [submitting, setSubmitting] = React.useState(false);
  const [
    selectedStudentForSummary,
    setSelectedStudentForSummary,
  ] = React.useState<StudentWithStats | null>(null);

  const { toast } = useToast();
  const firestore = useFirestore();

  React.useEffect(() => {
    setAttendance(
      students.reduce((acc, student) => {
        acc[student.id] = 'unmarked';
        return acc;
      }, {} as AttendanceState)
    );
  }, [students]);

  const handleAttendanceChange = (
    studentId: string,
    status: 'present' | 'absent'
  ) => {
    setAttendance((prev) => ({ ...prev, [studentId]: status }));
  };

  const handleSubmit = async () => {
    if (!firestore) return;

    const unmarkedCount = Object.values(attendance).filter(
      (s) => s === 'unmarked'
    ).length;
    if (unmarkedCount > 0) {
      toast({
        variant: 'destructive',
        title: 'Incomplete Attendance',
        description: `Please mark attendance for all ${students.length} students.`,
      });
      return;
    }

    setSubmitting(true);
    const date = format(new Date(), 'yyyy-MM-dd');
    const batch = writeBatch(firestore);

    students.forEach((student) => {
      const status = attendance[student.id];
      if (status !== 'unmarked') {
        // Use a predictable document ID to either create or overwrite the record for the day.
        const docId = `${student.id}_${date}`;
        const recordRef = doc(firestore, 'attendance', docId);
        batch.set(recordRef, {
          studentId: student.id,
          studentName: student.name,
          date: date,
          status: status,
        });
      }
    });

    try {
      await batch.commit();
      toast({
        title: 'Attendance Submitted',
        description: 'The attendance for today has been recorded successfully.',
      });
    } catch (error: any) {
      console.error('Error submitting attendance:', error);
      toast({
        variant: 'destructive',
        title: 'Submission Failed',
        description: 'Could not save attendance records.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <>
      <Card className="h-full flex flex-col">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Daily Attendance</CardTitle>
              <CardDescription>Mark attendance for {today}</CardDescription>
            </div>
            <Button size="sm" onClick={() => setIsAddStudentOpen(true)}>
              <PlusCircle className="mr-2" />
              Add Student
            </Button>
          </div>
        </CardHeader>
        <CardContent className="flex-grow overflow-hidden">
          <ScrollArea className="h-full">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead className="text-center">Today's Status</TableHead>
                  <TableHead className="text-right">Attendance %</TableHead>
                  <TableHead>
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={4} className="h-48 text-center">
                      <Loader className="mx-auto animate-spin text-primary" />
                    </TableCell>
                  </TableRow>
                ) : students.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="h-48 text-center">
                      No students found. Add a student to get started.
                    </TableCell>
                  </TableRow>
                ) : (
                  students.map((student) => (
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
                      <TableCell className="text-center">
                        <RadioGroup
                          value={attendance[student.id] || 'unmarked'}
                          onValueChange={(value: 'present' | 'absent') =>
                            handleAttendanceChange(student.id, value)
                          }
                          className="flex justify-center gap-4"
                        >
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem
                              value="present"
                              id={`present-${student.id}`}
                            />
                            <Label htmlFor={`present-${student.id}`}>
                              Present
                            </Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem
                              value="absent"
                              id={`absent-${student.id}`}
                            />
                            <Label htmlFor={`absent-${student.id}`}>
                              Absent
                            </Label>
                          </div>
                        </RadioGroup>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          {student.attendancePercentage >= 95 && (
                            <Badge
                              variant="secondary"
                              className="bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300"
                            >
                              <Award className="mr-1" />
                              Consistent
                            </Badge>
                          )}
                          {student.attendancePercentage < 70 && (
                            <Badge variant="destructive">
                              <AlertTriangle className="mr-1" />
                              At Risk
                            </Badge>
                          )}
                          <span className="font-semibold">
                            {student.attendancePercentage}%
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <span className="sr-only">Open menu</span>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem
                              onClick={() =>
                                setSelectedStudentForSummary(student)
                              }
                            >
                              <Sparkles className="mr-2 h-4 w-4" />
                              <span>AI Summary</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => {
                                if (
                                  confirm(`Delete ${student.name}?`) &&
                                  firestore
                                ) {
                                  deleteDocumentNonBlocking(
                                    doc(firestore, 'students', student.id)
                                  );
                                }
                              }}
                            >
                              <Trash className="mr-2 h-4 w-4" />
                              <span>Delete</span>
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
            <ScrollBar orientation="vertical" />
          </ScrollArea>
        </CardContent>
        <CardFooter className="justify-end border-t pt-6">
          <Button
            onClick={handleSubmit}
            disabled={submitting || isLoading || students.length === 0}
          >
            {submitting && <Loader className="mr-2 animate-spin" />}
            Submit Attendance
          </Button>
        </CardFooter>
      </Card>
      <AddStudentDialog
        open={isAddStudentOpen}
        onOpenChange={setIsAddStudentOpen}
      />
      {selectedStudentForSummary && (
        <AiSummaryDialog
          student={selectedStudentForSummary}
          open={!!selectedStudentForSummary}
          onOpenChange={() => setSelectedStudentForSummary(null)}
        />
      )}
    </>
  );
}
