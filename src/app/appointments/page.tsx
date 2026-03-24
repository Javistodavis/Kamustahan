"use client"

import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Clock, User, CheckCircle2, CalendarDays, Info } from 'lucide-react';
import { db, Appointment, User as UserType } from '@/lib/db';
import { Toaster } from '@/components/ui/toaster';
import { toast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import { cn } from '@/lib/utils';

export default function AppointmentsPage() {
  const { user } = useAuth();
  // Ensure the date is initialized to current time to start on the correct month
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

    if (date) {
      loadAvailableSlots(selectedCounselorId, date);
    }
  }, [selectedCounselorId, user]);

  const loadAvailableSlots = (cId: string, selectedDate: Date) => {
    const dayStr = selectedDate.toISOString().split('T')[0];
    const availability = db.getAvailability(cId).find(a => a.day === dayStr);
    setAvailableSlots(availability?.slots || []);
    setSelectedSlot(null);
  };

  const handleDateSelect = (newDate: Date | undefined) => {
    if (newDate) {
      setDate(newDate);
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
    <div className="space-y-8 animate-in fade-in duration-500 p-6 md:p-12 lg:p-16">
      <Toaster />
      <div className="space-y-1">
        <h1 className="text-3xl font-bold text-secondary">Appointments</h1>
        <p className="text-muted-foreground">Manage your sessions and scheduling.</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {user?.role === 'student' ? (
          <Card className="shadow-2xl border-none bg-white overflow-hidden flex flex-col">
            <CardHeader className="bg-primary/5 border-b shrink-0">
              <CardTitle className="flex items-center gap-2">
                <CalendarDays className="h-5 w-5 text-primary" /> Schedule a Session
              </CardTitle>
              <CardDescription>Select a counselor and date to see availability.</CardDescription>
            </CardHeader>
            <CardContent className="p-4 md:p-8 space-y-8 flex-1 overflow-y-auto">
              <div className="space-y-3">
                <label className="text-sm font-bold text-secondary flex items-center gap-2">
                  <User className="h-4 w-4" /> Choose Your Counselor
                </label>
                <Select value={selectedCounselorId} onValueChange={setSelectedCounselorId}>
                  <SelectTrigger className="h-12 border-primary/20 focus:ring-primary">
                    <SelectValue placeholder="Select a counselor" />
                  </SelectTrigger>
                  <SelectContent>
                    {counselors.map(c => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <label className="text-sm font-bold text-secondary flex items-center gap-2">
                  <CalendarDays className="h-4 w-4" /> Pick a Date
                </label>
                <div className="flex justify-center w-full max-w-full overflow-hidden">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={handleDateSelect}
                    className="w-full border-none shadow-none p-0"
                    disabled={(date) => date < new Date(new Date().setHours(0,0,0,0))}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-secondary flex items-center gap-2">
                    <Clock className="h-4 w-4" /> Available Slots
                  </span>
                  {date && (
                    <Badge variant="outline" className="text-[10px] uppercase font-bold text-primary border-primary/20">
                      {date.toLocaleDateString()}
                    </Badge>
                  )}
                </div>
                
                {availableSlots.length > 0 ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {availableSlots.map(slot => (
                      <Button 
                        key={slot} 
                        variant={selectedSlot === slot ? "default" : "outline"} 
                        size="lg" 
                        className={cn(
                          "transition-all rounded-xl h-14 text-sm font-bold",
                          selectedSlot === slot ? "shadow-md scale-105" : "hover:bg-primary/5"
                        )}
                        onClick={() => setSelectedSlot(slot)}
                      >
                        {slot}
                      </Button>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-10 text-center space-y-2 bg-muted/20 rounded-2xl border-2 border-dashed">
                    <Info className="h-6 w-6 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground font-medium">No availability found for this day.</p>
                  </div>
                )}
                
                <Button 
                  className="w-full mt-6 h-16 text-lg shadow-xl font-bold rounded-2xl" 
                  size="lg" 
                  onClick={handleBook}
                  disabled={!selectedSlot}
                >
                  Request Session
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="flex flex-col items-center justify-center p-12 bg-muted/10 rounded-3xl border-2 border-dashed h-full">
             <CalendarDays className="h-12 w-12 text-muted-foreground mb-4" />
             <h3 className="text-xl font-bold text-secondary">Student Self-Booking</h3>
             <p className="text-sm text-muted-foreground text-center mt-2 max-w-xs">
               Students can book sessions with you based on your published availability. 
               Go to your Availability page to manage your slots.
             </p>
             <Button className="mt-6" variant="outline" onClick={() => window.location.href = '/dashboard/counselor/availability'}>
               Manage My Availability
             </Button>
          </div>
        )}

        <div className="space-y-6 lg:col-span-1">
          {user?.role === 'student' && selectedCounselor && (
            <Card className="shadow-md border-none bg-primary/5">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Selected Professional</CardTitle>
              </CardHeader>
              <CardContent className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center text-primary shadow-inner">
                  <User className="h-8 w-8" />
                </div>
                <div>
                  <p className="font-bold text-secondary text-lg">{selectedCounselor.name}</p>
                  <p className="text-sm text-muted-foreground">Guidance Counselor</p>
                  <Badge className="mt-1 bg-primary text-white border-none px-3 font-bold">Priority Support</Badge>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="space-y-4">
            <h3 className="text-xl font-bold text-secondary flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-primary" /> {user?.role === 'student' ? 'My Schedule' : 'Upcoming Sessions'}
            </h3>
            <div className="space-y-3">
              {myAppointments.length > 0 ? (
                myAppointments.map(app => (
                  <Card key={app.id} className="shadow-sm border-l-4 border-l-primary hover:shadow-md transition-all">
                    <CardContent className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="bg-secondary/10 p-2 rounded-lg text-secondary">
                          <CalendarDays className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-bold text-secondary text-base">
                            {user?.role === 'student' ? app.counselorName : app.studentName}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                            <Clock className="h-3 w-3" />
                            {app.date} at {app.time}
                          </div>
                        </div>
                      </div>
                      <Badge className={cn("px-3 py-1 font-bold", getStatusColor(app.status))} variant="outline">
                        {app.status.toUpperCase()}
                      </Badge>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-2xl bg-muted/5">
                  No upcoming sessions found.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
