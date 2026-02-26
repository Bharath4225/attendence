'use client';

import * as React from 'react';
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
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
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  MoreHorizontal,
  PlusCircle,
  Award,
  AlertTriangle,
  Sparkles,
  Edit,
  Trash,
  Loader,
} from 'lucide-react';

import type { StudentWithStats } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { getAttendanceSummaryAction } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

type StudentTableProps = {
  students: StudentWithStats[];
};

type AttendanceState = {
  [studentId: string]: 'present' | 'absent' | 'unmarked';
};

function AddStudentDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Student</DialogTitle>
          <DialogDescription>
            Enter the details for the new student.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">
              Name
            </Label>
            <Input id="name" className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="email" className="text-right">
              Email
            </Label>
            <Input id="email" type="email" className="col-span-3" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit">Add Student</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function AiSummaryDialog({ student, open, onOpenChange }: { student: StudentWithStats, open: boolean, onOpenChange: (open: boolean) => void }) {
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
        period: "this month"
      }).then(result => {
        if(result.success) {
          setSummary(result.summary);
        } else {
          setError(result.error || 'An unknown error occurred.');
        }
      }).finally(() => {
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
  )
}

function StudentActions({ student }: { student: StudentWithStats }) {
  const [isSummaryOpen, setIsSummaryOpen] = React.useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Actions</DropdownMenuLabel>
          <DropdownMenuItem onClick={() => setIsSummaryOpen(true)}>
            <Sparkles className="mr-2 h-4 w-4" />
            <span>AI Summary</span>
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Edit className="mr-2 h-4 w-4" />
            <span>Edit</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="text-destructive">
            <Trash className="mr-2 h-4 w-4" />
            <span>Delete</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {isSummaryOpen && <AiSummaryDialog student={student} open={isSummaryOpen} onOpenChange={setIsSummaryOpen} />}
    </>
  );
}

export default function StudentTable({ students }: StudentTableProps) {
  const [isAddStudentOpen, setIsAddStudentOpen] = React.useState(false);
  const [attendance, setAttendance] = React.useState<AttendanceState>(() =>
    students.reduce((acc, student) => {
      acc[student.id] = 'unmarked';
      return acc;
    }, {} as AttendanceState)
  );
  const { toast } = useToast();

  const handleAttendanceChange = (studentId: string, status: 'present' | 'absent') => {
    setAttendance((prev) => ({ ...prev, [studentId]: status }));
  };

  const handleSubmit = () => {
    const unmarkedStudents = Object.values(attendance).filter(s => s === 'unmarked').length;
    if (unmarkedStudents > 0) {
      toast({
        variant: 'destructive',
        title: 'Incomplete Attendance',
        description: `Please mark attendance for all ${students.length} students.`,
      });
      return;
    }
    
    console.log('Submitted Attendance:', attendance);
    toast({
      title: 'Attendance Submitted',
      description: 'The attendance for today has been recorded successfully.',
    });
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
              <CardDescription>
                Mark attendance for {today}
              </CardDescription>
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
                {students.map((student) => {
                  const avatar = PlaceHolderImages.find(
                    (img) => img.id === student.avatarId
                  );
                  return (
                    <TableRow key={student.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar>
                            {avatar && (
                              <AvatarImage
                                src={avatar.imageUrl}
                                alt={avatar.description}
                                data-ai-hint={avatar.imageHint}
                              />
                            )}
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
                          defaultValue={attendance[student.id]}
                          onValueChange={(value: 'present' | 'absent') =>
                            handleAttendanceChange(student.id, value)
                          }
                          className="flex justify-center gap-4"
                        >
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="present" id={`present-${student.id}`} />
                            <Label htmlFor={`present-${student.id}`}>Present</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="absent" id={`absent-${student.id}`} />
                            <Label htmlFor={`absent-${student.id}`}>Absent</Label>
                          </div>
                        </RadioGroup>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          {student.attendancePercentage >= 95 && (
                            <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300">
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
                        <StudentActions student={student} />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            <ScrollBar orientation="vertical" />
          </ScrollArea>
        </CardContent>
        <CardFooter className="justify-end border-t pt-6">
          <Button onClick={handleSubmit}>Submit Attendance</Button>
        </CardFooter>
      </Card>
      <AddStudentDialog open={isAddStudentOpen} onOpenChange={setIsAddStudentOpen} />
    </>
  );
}
