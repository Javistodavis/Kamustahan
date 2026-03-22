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
  date: string; // ISO date string
  time: string;
  status: 'pending' | 'confirmed' | 'cancelled';
}

export interface Availability {
  id: string;
  counselorId: string;
  day: string; // e.g., '2024-05-20' or 'Monday'
  slots: string[]; // e.g., ['09:00 AM', '10:30 AM']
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

const AVAILABILITY: Availability[] = [
  {
    id: 'a1',
    counselorId: 'c1',
    day: new Date().toISOString().split('T')[0],
    slots: ['09:00 AM', '10:30 AM', '01:30 PM', '03:00 PM']
  }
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
  getAppointments: () => APPOINTMENTS,
  getStudentAppointments: (studentId: string) => APPOINTMENTS.filter(a => a.studentId === studentId),
  getCounselorAppointments: (counselorId: string) => APPOINTMENTS.filter(a => a.counselorId === counselorId),
  addAppointment: (app: Omit<Appointment, 'id'>) => {
    const newApp = { ...app, id: Math.random().toString(36).substr(2, 9) };
    APPOINTMENTS.push(newApp as Appointment);
    return newApp;
  },
  updateAppointmentStatus: (id: string, status: Appointment['status']) => {
    const app = APPOINTMENTS.find(a => a.id === id);
    if (app) app.status = status;
  },
  getAvailability: (counselorId: string) => AVAILABILITY.filter(a => a.counselorId === counselorId),
  updateAvailability: (counselorId: string, day: string, slots: string[]) => {
    const existing = AVAILABILITY.find(a => a.counselorId === counselorId && a.day === day);
    if (existing) {
      existing.slots = slots;
    } else {
      AVAILABILITY.push({
        id: Math.random().toString(36).substr(2, 9),
        counselorId,
        day,
        slots
      });
    }
  }
};
