export type Role = 'student' | 'counselor';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface AIInsight {
  reflection: string;
  biologicalFactors: string;
  cognitivePatterns: string;
  environmentalTriggers: string;
}

export interface CheckIn {
  id: string;
  studentId: string;
  studentName: string;
  mood: 'Great' | 'Okay' | 'Not Good';
  timestamp: Date;
  responses: { question: string; answer: string }[];
  aiInsight?: AIInsight;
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

export interface Experiment {
  id: string;
  studentId: string;
  title: string;
  description: string;
  durationDays: number;
  startDate?: Date;
  status: 'available' | 'active' | 'completed';
  results?: string;
}

export interface RelationshipAnalysis {
  id: string;
  studentId: string;
  timestamp: Date;
  conflictDescription: string;
  analysis: {
    whatWentWrong: string;
    communicationTips: string[];
    attachmentPerspective: string;
  };
}

export interface CognitiveReframing {
  id: string;
  studentId: string;
  timestamp: Date;
  originalThought: string;
  distortionType: string;
  evidenceAgainst: string;
  balancedThought: string;
}

// In-memory mock storage
const USERS: User[] = [
  { id: 's1', name: 'Juan Dela Cruz', email: 'juan@example.com', role: 'student' },
  { id: 'c1', name: 'Dr. Maria Clara', email: 'maria@example.com', role: 'counselor' },
  { id: 'c2', name: 'Dr. Aris Rodriguez', email: 'aris@example.com', role: 'counselor' },
];

const CHECK_INS: CheckIn[] = [
  {
    id: 'ch1',
    studentId: 's1',
    studentName: 'Juan Dela Cruz',
    mood: 'Okay',
    timestamp: new Date(Date.now() - 86400000 * 2),
    responses: [{ question: 'What is on your mind?', answer: 'Heavy workload and feeling isolated.' }],
    aiInsight: {
      reflection: 'You are managing a lot. Remember to breathe.',
      biologicalFactors: 'Stress from workload can lead to cortisol spikes, affecting your sleep quality.',
      cognitivePatterns: 'You might be experiencing "catastrophizing" where the workload feels insurmountable.',
      environmentalTriggers: 'High academic pressure is a significant external stressor for you right now.'
    },
    urgencyScore: 2
  }
];

const APPOINTMENTS: Appointment[] = [];
const AVAILABILITY: Availability[] = [
  {
    id: 'a1',
    counselorId: 'c1',
    day: new Date().toISOString().split('T')[0],
    slots: ['09:00 AM', '10:30 AM', '01:30 PM', '03:00 PM']
  },
  {
    id: 'a2',
    counselorId: 'c2',
    day: new Date().toISOString().split('T')[0],
    slots: ['11:00 AM', '11:30 AM', '02:00 PM', '04:00 PM', '04:30 PM']
  }
];

const GOALS: Goal[] = [
  { id: 'g1', studentId: 's1', title: 'Mediate for 5 mins', category: 'Mindfulness', completed: false },
  { id: 'g2', studentId: 's1', title: 'Sleep 8 hours', category: 'Sleep', completed: true },
];

const EXPERIMENTS: Experiment[] = [
  { id: 'e1', studentId: 's1', title: '7-Hour Sleep Test', description: 'Try sleeping at least 7 hours for 3 consecutive days.', durationDays: 3, status: 'available' },
  { id: 'e2', studentId: 's1', title: 'Digital Detox', description: 'Limit social media to 30 minutes a day for a week.', durationDays: 7, status: 'available' },
  { id: 'e3', studentId: 's1', title: 'Movement Hack', description: 'Walk for 15 minutes immediately after waking up for 5 days.', durationDays: 5, status: 'available' },
];

const RELATIONSHIP_ANALYSES: RelationshipAnalysis[] = [];
const COGNITIVE_REFRAMINGS: CognitiveReframing[] = [];

export const db = {
  getUsers: () => USERS,
  getUser: (id: string) => USERS.find(u => u.id === id),
  getCounselors: () => USERS.filter(u => u.role === 'counselor'),
  getCheckIns: () => [...CHECK_INS].sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()),
  getStudentCheckIns: (studentId: string) => CHECK_INS.filter(c => c.studentId === studentId).sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()),
  addCheckIn: (checkIn: Omit<CheckIn, 'id'>) => {
    const newCheckIn = { ...checkIn, id: Math.random().toString(36).substr(2, 9) };
    CHECK_INS.push(newCheckIn as CheckIn);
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
  getExperiments: (studentId: string) => EXPERIMENTS.filter(e => e.studentId === studentId),
  startExperiment: (id: string) => {
    const exp = EXPERIMENTS.find(e => e.id === id);
    if (exp) {
      exp.status = 'active';
      exp.startDate = new Date();
    }
  },
  completeExperiment: (id: string, results: string) => {
    const exp = EXPERIMENTS.find(e => e.id === id);
    if (exp) {
      exp.status = 'completed';
      exp.results = results;
    }
  },
  addRelationshipAnalysis: (analysis: Omit<RelationshipAnalysis, 'id'>) => {
    const newAnalysis = { ...analysis, id: Math.random().toString(36).substr(2, 9) };
    RELATIONSHIP_ANALYSES.push(newAnalysis as RelationshipAnalysis);
    return newAnalysis;
  },
  getRelationshipAnalyses: (studentId: string) => RELATIONSHIP_ANALYSES.filter(r => r.studentId === studentId).sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()),
  addCognitiveReframing: (reframing: Omit<CognitiveReframing, 'id'>) => {
    const newReframing = { ...reframing, id: Math.random().toString(36).substr(2, 9) };
    COGNITIVE_REFRAMINGS.push(newReframing as CognitiveReframing);
    return newReframing;
  },
  getCognitiveReframings: (studentId: string) => COGNITIVE_REFRAMINGS.filter(r => r.studentId === studentId).sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()),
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
        // Priority formula: Severity weight + Frequency weight
        priorityScore: (data.maxUrgency * 10) + (data.count * 2)
      }))
      .sort((a, b) => b.priorityScore - a.priorityScore);
  }
};