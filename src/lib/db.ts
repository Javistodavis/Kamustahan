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
}

export interface Appointment {
  id: string;
  studentId: string;
  counselorId: string;
  studentName: string;
  counselorName: string;
  date: Date;
  status: 'pending' | 'confirmed' | 'cancelled';
}

// In-memory mock storage for the session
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
    timestamp: new Date(Date.now() - 86400000),
    responses: [
      { question: 'What is on your mind?', answer: 'Studies are getting a bit heavy.' },
    ],
    aiInsight: 'It sounds like you are feeling a bit overwhelmed by your academic workload. Remember to take small breaks and breathe.',
    urgencyScore: 2,
    urgencyJustification: 'Student reports manageable stress levels related to academics.'
  }
];

const APPOINTMENTS: Appointment[] = [];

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
  getAppointments: () => APPOINTMENTS,
  addAppointment: (app: Omit<Appointment, 'id'>) => {
    const newApp = { ...app, id: Math.random().toString(36).substr(2, 9) };
    APPOINTMENTS.push(newApp);
    return newApp;
  }
};
