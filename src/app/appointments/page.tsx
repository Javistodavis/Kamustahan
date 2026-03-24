"use client"

import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Clock, User, CheckCircle2, CalendarDays } from 'lucide-react';
import { db, Appointment, User as UserType } from '@/lib/db';
import { Toaster } from '@/components/ui/toaster';
import { toast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import { cn } from '@/lib/utils';

export default function AppointmentsPage() {
  const { user } = useAuth();
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [booked, setBooked] = useState(false);
  const [myAppointments, setMyAppointments] = useState<Appointment[]>([]);
  const [counselors, setCounselors] = useState<UserType[]>([]);
  const [selectedCounselorId, setSelectedCounselorId] = useState<string>('c1');

  useEffect(() => {
    const allCounselors = db.getCounselors();
    setCounselors(allCounselors);

    if (user) {
      if (user.role === 'student') {
        setMyAppointments(db.getStudentAppointments(user.id));
      } else {
        setMyAppointments(db.getCounselorAppointments(user.id));
      }
    }

    loadAvailableSlots(selectedCounselorId, new Date());
  }, [selectedCounselorId, user]);

  const loadAvailableSlots = (cId: string, selectedDate: Date) => {
    const dayStr = selectedDate.toISOString().split('T')[0];
    const availability = db.getAvailability(cId).find(a => a.day === dayStr);
    setAvailableSlots(availability?.slots || []);
    setSelectedSlot(null);
  };

  const handleDateSelect = (newDate: Date | undefined) => {
    setDate(newDate);
    if (newDate) {
      loadAvailableSlots(selectedCounselorId, newDate);
    }
  };

  const handleBook = () => {
    if (!date || !selectedSlot || !user) return;

    const counselor = db.getUser(selectedCounselorId);

    db.addAppointment({
      studentId: user.id,
      counselorId: selectedCounselorId,
      studentName: user.name,
      counselorName: counselor?.name || 'Counselor',
      date: date.toISOString().split('T')[0],
      time: selectedSlot,
      status: 'pending'
    });

    setBooked(true);
    setMyAppointments(db.getStudentAppointments(user.id));
    
    toast({
      title: "Request Sent",
      description: "Your session request is pending approval.",
    });
  };

  const getStatusColor = (status: Appointment['status']) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-700 border-green-200';
      case 'pending': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'cancelled': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const selectedCounselor = counselors.find(c => c.id === selectedCounselorId);

  if (booked) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] animate-in zoom-in duration-500 p-6">
        <Card className="max-w-md w-full text-center p-8 space-y-4">
          <div className="bg-primary/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="h-8 w-8 text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-secondary">Appointment Requested!</h2>
          <p className="text-muted-foreground">Your request for a session with {selectedCounselor?.name} on {date?.toLocaleDateString()} at {selectedSlot} has been sent for approval.</p>
          <Button className="w-full" onClick={() => setBooked(false)}>Done</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 p-4 md:p-8 lg:p-12">
      <Toaster />
      <div className="space-y-1">
        <h1 className="text-3xl font-bold text-secondary">Appointments</h1>
        <p className="text-muted-foreground">Manage your sessions and scheduling.</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {user?.role === 'student' && (
          <Card className="shadow-2xl border-none">
            <CardHeader>
              <CardTitle>Schedule a Session</CardTitle>
              <CardDescription>Select a counselor and date to see availability.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-8">
              <div className="w-full space-y-2">
                <label className="text-sm font-semibold text-secondary">Choose Counselor</label>
                <Select value={selectedCounselorId} onValueChange={setSelectedCounselorId}>
                  <SelectTrigger className="h-12">
                    <SelectValue placeholder="Select a counselor" />
                  </SelectTrigger>
                  <SelectContent>
                    {counselors.map(c => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="w-full flex justify-center">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={handleDateSelect}
                  className="w-full max-w-sm md:max-w-md"
                />
              </div>

              <div className="w-full space-y-4">
                <span className="text-sm font-semibold flex items-center gap-2">
                  <Clock className="h-4 w-4" /> Available Time Slots for {date?.toLocaleDateString()}
                </span>
                {availableSlots.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {availableSlots.map(slot => (
                      <Button 
                        key={slot} 
                        variant={selectedSlot === slot ? "default" : "outline"} 
                        size="lg" 
                        className="transition-all rounded-xl h-14 text-sm md:text-base font-medium"
                        onClick={() => setSelectedSlot(slot)}
                      >
                        {slot}
                      </Button>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-sm text-muted-foreground bg-muted/30 rounded-2xl border-2 border-dashed">
                    No available slots for this date or counselor.
                  </div>
                )}
                <Button 
                  className="w-full mt-6 h-16 text-lg shadow-xl" 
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
          {user?.role === 'student' && selectedCounselor && (
            <Card className="shadow-md border-none bg-primary/5">
              <CardHeader>
                <CardTitle className="text-lg">About Your Selection</CardTitle>
              </CardHeader>
              <CardContent className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center text-primary shadow-inner">
                  <User className="h-8 w-8" />
                </div>
                <div>
                  <p className="font-bold text-secondary text-lg">{selectedCounselor.name}</p>
                  <p className="text-sm text-muted-foreground">Guidance Counselor</p>
                  <Badge className="mt-1 bg-primary text-white border-none px-3">Available for sessions</Badge>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="space-y-4">
            <h3 className="text-xl font-bold text-secondary flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-primary" /> {user?.role === 'student' ? 'My Appointments' : 'Upcoming Student Sessions'}
            </h3>
            <div className="space-y-3">
              {myAppointments.length > 0 ? (
                myAppointments.map(app => (
                  <Card key={app.id} className="shadow-sm border-l-4 border-l-primary hover:shadow-md transition-shadow">
                    <CardContent className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="bg-secondary/10 p-2 rounded-lg text-secondary">
                          <CalendarDays className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-bold text-secondary">
                            {user?.role === 'student' ? app.counselorName : app.studentName}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            {app.date} at {app.time}
                          </div>
                        </div>
                      </div>
                      <Badge className={cn("px-3 py-1", getStatusColor(app.status))} variant="outline">
                        {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                      </Badge>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-2xl bg-muted/5">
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
