"use client"

import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Badge } from '@/components/ui/badge';
import { Clock, User, CheckCircle2, CalendarDays } from 'lucide-react';
import { db, Appointment } from '@/lib/db';
import { format } from 'date-fns';
import { Toaster } from '@/components/ui/toaster';
import { toast } from '@/hooks/use-toast';

export default function AppointmentsPage() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [booked, setBooked] = useState(false);
  const [myAppointments, setMyAppointments] = useState<Appointment[]>([]);
  const [role, setRole] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const userRole = localStorage.getItem('userRole');
    const uId = localStorage.getItem('userId');
    setRole(userRole);
    setUserId(uId);
    
    if (uId) {
      if (userRole === 'student') {
        setMyAppointments(db.getStudentAppointments(uId));
      } else {
        setMyAppointments(db.getCounselorAppointments(uId));
      }
    }

    loadAvailableSlots(new Date());
  }, []);

  const loadAvailableSlots = (selectedDate: Date) => {
    const dayStr = selectedDate.toISOString().split('T')[0];
    const availability = db.getAvailability('c1').find(a => a.day === dayStr);
    setAvailableSlots(availability?.slots || []);
    setSelectedSlot(null);
  };

  const handleDateSelect = (newDate: Date | undefined) => {
    setDate(newDate);
    if (newDate) {
      loadAvailableSlots(newDate);
    }
  };

  const handleBook = () => {
    if (!date || !selectedSlot || !userId) return;

    db.addAppointment({
      studentId: userId,
      counselorId: 'c1',
      studentName: localStorage.getItem('userName') || 'Student',
      counselorName: 'Dr. Maria Clara',
      date: date.toISOString().split('T')[0],
      time: selectedSlot,
      status: 'pending'
    });

    setBooked(true);
    if (userId) {
      setMyAppointments(db.getStudentAppointments(userId));
    }
  };

  const getStatusColor = (status: Appointment['status']) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-700 border-green-200';
      case 'pending': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'cancelled': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  if (booked) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] animate-in zoom-in duration-500">
        <Card className="max-w-md w-full text-center p-8 space-y-4">
          <div className="bg-primary/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="h-8 w-8 text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-secondary">Appointment Requested!</h2>
          <p className="text-muted-foreground">Your request for a session on {date?.toLocaleDateString()} at {selectedSlot} has been sent for approval.</p>
          <Button className="w-full" onClick={() => setBooked(false)}>Done</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <Toaster />
      <div className="space-y-1">
        <h1 className="text-3xl font-bold text-secondary">Appointments</h1>
        <p className="text-muted-foreground">Manage your sessions and scheduling.</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {role === 'student' && (
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle>Schedule a Session</CardTitle>
              <CardDescription>Select a date and time to see your counselor.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center">
              <Calendar
                mode="single"
                selected={date}
                onSelect={handleDateSelect}
                className="rounded-md border shadow-sm mb-6"
              />
              <div className="w-full space-y-4">
                <span className="text-sm font-semibold">Available Time Slots for {date?.toLocaleDateString()}</span>
                {availableSlots.length > 0 ? (
                  <div className="grid grid-cols-3 gap-2">
                    {availableSlots.map(slot => (
                      <Button 
                        key={slot} 
                        variant={selectedSlot === slot ? "default" : "outline"} 
                        size="sm" 
                        className="transition-all"
                        onClick={() => setSelectedSlot(slot)}
                      >
                        {slot}
                      </Button>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4 text-sm text-muted-foreground bg-muted/30 rounded-lg">
                    No available slots for this date.
                  </div>
                )}
                <Button 
                  className="w-full mt-4" 
                  size="lg" 
                  onClick={handleBook}
                  disabled={!selectedSlot}
                >
                  Request Appointment
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="space-y-6 lg:col-span-1">
          {role === 'student' && (
            <Card className="shadow-md">
              <CardHeader>
                <CardTitle className="text-lg">Your Assigned Counselor</CardTitle>
              </CardHeader>
              <CardContent className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                  <User className="h-8 w-8" />
                </div>
                <div>
                  <p className="font-bold text-secondary text-lg">Dr. Maria Clara</p>
                  <p className="text-sm text-muted-foreground">Guidance Counselor</p>
                  <Badge className="mt-1 bg-primary/20 text-primary border-none">Available</Badge>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="space-y-4">
            <h3 className="text-xl font-bold text-secondary">
              {role === 'student' ? 'My Appointments' : 'Upcoming Student Sessions'}
            </h3>
            <div className="space-y-3">
              {myAppointments.length > 0 ? (
                myAppointments.map(app => (
                  <Card key={app.id} className="shadow-sm border-l-4 border-l-primary">
                    <CardContent className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="bg-secondary/10 p-2 rounded-lg text-secondary">
                          <CalendarDays className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-semibold text-secondary">
                            {role === 'student' ? app.counselorName : app.studentName}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            {app.date} at {app.time}
                          </div>
                        </div>
                      </div>
                      <Badge className={getStatusColor(app.status)} variant="outline">
                        {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                      </Badge>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-xl">
                  No upcoming appointments found.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
