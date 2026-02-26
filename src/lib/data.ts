import type { Student } from './types';

// Helper to generate random attendance for a given number of working days
function generateAttendance(totalWorkingDays: number): { date: string, status: 'present' | 'absent' }[] {
  const attendance: { date: string, status: 'present' | 'absent' }[] = [];
  const today = new Date();
  
  // Let's create more varied attendance records
  const presentDays = Math.floor(totalWorkingDays * (0.6 + Math.random() * 0.4)); // 60% to 100% attendance
  
  let presentCount = 0;
  let absentCount = 0;
  const absentDays = totalWorkingDays - presentDays;

  for (let i = 0; i < totalWorkingDays; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() - (totalWorkingDays - 1 - i));
    const dateString = date.toISOString().split('T')[0];

    // Distribute present and absent days randomly
    const shouldBePresent = Math.random() < (presentDays - presentCount) / (totalWorkingDays - i);

    if (shouldBePresent && presentCount < presentDays) {
      attendance.push({ date: dateString, status: 'present' });
      presentCount++;
    } else if (absentCount < absentDays) {
      attendance.push({ date: dateString, status: 'absent' });
      absentCount++;
    } else {
      // fallback to present if absent days are all used up
      attendance.push({ date: dateString, status: 'present' });
      presentCount++;
    }
  }
  return attendance;
}


const firstNames = ["Liam", "Olivia", "Noah", "Emma", "Oliver", "Ava", "Elijah", "Charlotte", "William", "Sophia", "James", "Amelia", "Benjamin", "Isabella", "Lucas", "Mia", "Henry", "Evelyn", "Alexander", "Harper", "Sebastian", "Abigail", "Jack", "Emily", "Aiden", "Madison", "Matthew", "Lily", "Joseph", "Chloe", "Levi", "Grace", "Daniel", "Zoe", "David", "Avery", "Michael", "Sofia", "Samuel", "Riley", "Owen", "Eleanor", "Caleb", "Hannah", "Ryan", "Lillian", "Nathan", "Addison", "Isaac", "Aubrey", "Gabriel", "Scarlett", "Anthony", "Layla", "John", "Aria", "Dylan", "Nora", "Luke", "Brooklyn", "Wyatt", "Penelope", "Andrew", "Mila", "Julian", "Luna", "Joshua", "Victoria", "Eli", "Stella", "Aaron", "Hazel", "Jonathan", "Aurora"];
const lastNames = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin", "Lee", "Perez", "Thompson", "White", "Harris", "Sanchez", "Clark", "Lewis", "Robinson", "Walker"];

function generateStudents(count: number): Student[] {
  const students: Student[] = [];
  const usedNames = new Set();

  while (students.length < count) {
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    const name = `${firstName} ${lastName}`;
    
    if (usedNames.has(name)) {
      continue; // Avoid duplicate names
    }
    usedNames.add(name);

    const i = students.length + 1;
    const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@example.com`;
    
    students.push({
      id: `STU-${String(i).padStart(3, '0')}`,
      name: name,
      email: email,
      avatarId: `student-avatar-${(i % 8) + 1}`,
      totalWorkingDays: 20,
      attendance: generateAttendance(20),
    });
  }
  return students;
}


export const students: Student[] = generateStudents(70);
