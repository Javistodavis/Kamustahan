export type Role = 'student' | 'counselor';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface CheckIn {
  id: string;
  studentId: string;
  studentName: string;
  mood: 'Great' | 'Okay' | 'Not Good';
  timestamp: Date;
  responses: { question: string; answer: string }[];
  aiInsight?: string;
  urgencyScore?: number;
  urgencyJustification?: string;
  isCrisis?: boolean;
}

export interface Appointment {
  id: string;
  studentId: string;
  counselorId: string;
  studentName: string;
  counselorName: string;
  date: string; // ISO date string
  time: string;
  status: 'pending' | 'confirmed' | 'cancelled';
}

export interface Availability {
  id: string;
  counselorId: string;
  day: string; // e.g., '2024-05-20'
  slots: string[];
}

export interface Goal {
  id: string;
  studentId: string;
  title: string;
  category: 'Mindfulness' | 'Sleep' | 'Social' | 'Activity';
  completed: boolean;
}

// In-memory mock storage
const USERS: User[] = [
  { id: 's1', name: 'Juan Dela Cruz', email: 'juan@example.com', role: 'student' },
  { id: 'c1', name: 'Dr. Maria Clara', email: 'maria@example.com', role: 'counselor' },
];

const CHECK_INS: CheckIn[] = [
  {
    id: 'ch1',
    studentId: 's1',
    studentName: 'Juan Dela Cruz',
    mood: 'Okay',
    timestamp: new Date(Date.now() - 86400000 * 2),
    responses: [{ question: 'What is on your mind?', answer: 'Heavy workload.' }],
    aiInsight: 'You are managing a lot. Remember to breathe.',
    urgencyScore: 2
  },
  {
    id: 'ch2',
    studentId: 's1',
    studentName: 'Juan Dela Cruz',
    mood: 'Not Good',
    timestamp: new Date(Date.now() - 86400000),
    responses: [{ question: 'What is on your mind?', answer: 'Feeling quite lonely today.' }],
    aiInsight: 'Loneliness is hard. Connecting with a friend might help.',
    urgencyScore: 3
  }
];

const APPOINTMENTS: Appointment[] = [];
const AVAILABILITY: Availability[] = [
  {
    id: 'a1',
    counselorId: 'c1',
    day: new Date().toISOString().split('T')[0],
    slots: ['09:00 AM', '10:30 AM', '01:30 PM', '03:00 PM']
  }
];

const GOALS: Goal[] = [
  { id: 'g1', studentId: 's1', title: 'Mediate for 5 mins', category: 'Mindfulness', completed: false },
  { id: 'g2', studentId: 's1', title: 'Sleep 8 hours', category: 'Sleep', completed: true },
];

export const db = {
  getUsers: () => USERS,
  getUser: (id: string) => USERS.find(u => u.id === id),
  getCheckIns: () => [...CHECK_INS].sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()),
  getStudentCheckIns: (studentId: string) => CHECK_INS.filter(c => c.studentId === studentId).sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()),
  addCheckIn: (checkIn: Omit<CheckIn, 'id'>) => {
    const newCheckIn = { ...checkIn, id: Math.random().toString(36).substr(2, 9) };
    CHECK_INS.push(newCheckIn);
    return newCheckIn;
  },
  getGoals: (studentId: string) => GOALS.filter(g => g.studentId === studentId),
  toggleGoal: (id: string) => {
    const goal = GOALS.find(g => g.id === id);
    if (goal) goal.completed = !goal.completed;
  },
  getAppointments: () => APPOINTMENTS,
  getStudentAppointments: (studentId: string) => APPOINTMENTS.filter(a => a.studentId === studentId),
  getCounselorAppointments: (counselorId: string) => APPOINTMENTS.filter(a => a.counselorId === counselorId),
  addAppointment: (app: Omit<Appointment, 'id'>) => {
    const newApp = { ...app, id: Math.random().toString(36).substr(2, 9) };
    APPOINTMENTS.push(newApp as Appointment);
    return newApp;
  },
  getAvailability: (counselorId: string) => AVAILABILITY.filter(a => a.counselorId === counselorId),
  updateAvailability: (counselorId: string, day: string, slots: string[]) => {
    const existingIndex = AVAILABILITY.findIndex(a => a.counselorId === counselorId && a.day === day);
    if (existingIndex > -1) {
      AVAILABILITY[existingIndex].slots = slots;
    } else {
      AVAILABILITY.push({ id: Math.random().toString(36).substr(2, 9), counselorId, day, slots });
    }
  },
  // Logic to rank students for the counselor
  getPrioritizedStudents: () => {
    const studentMap: Record<string, { name: string, count: number, maxUrgency: number, latestCheckIn: CheckIn }> = {};
    
    CHECK_INS.forEach(c => {
      if (!studentMap[c.studentId]) {
        studentMap[c.studentId] = { 
          name: c.studentName, 
          count: 0, 
          maxUrgency: 0, 
          latestCheckIn: c 
        };
      }
      studentMap[c.studentId].count += 1;
      studentMap[c.studentId].maxUrgency = Math.max(studentMap[c.studentId].maxUrgency, c.urgencyScore || 0);
      
      if (c.timestamp > studentMap[c.studentId].latestCheckIn.timestamp) {
        studentMap[c.studentId].latestCheckIn = c;
      }
    });

    return Object.entries(studentMap)
      .map(([id, data]) => ({
        id,
        ...data,
        // Calculate priority score: High urgency weighted heavily + frequency
        priorityScore: (data.maxUrgency * 10) + (data.count * 2)
      }))
      .sort((a, b) => b.priorityScore - a.priorityScore);
  }
};