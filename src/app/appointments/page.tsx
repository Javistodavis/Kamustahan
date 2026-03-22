"use client"

import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Badge } from '@/components/ui/badge';
import { Clock, User, CheckCircle2 } from 'lucide-react';

export default function AppointmentsPage() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [booked, setBooked] = useState(false);

  const timeSlots = ["09:00 AM", "10:30 AM", "01:30 PM", "03:00 PM", "04:30 PM"];

  const handleBook = () => {
    setBooked(true);
  };

  if (booked) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] animate-in zoom-in duration-500">
        <Card className="max-w-md w-full text-center p-8 space-y-4">
          <div className="bg-primary/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="h-8 w-8 text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-secondary">Appointment Requested!</h2>
          <p className="text-muted-foreground">Your request for a session on {date?.toLocaleDateString()} has been sent to the counselor for approval.</p>
          <Button className="w-full" onClick={() => setBooked(false)}>Done</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold text-secondary">Appointments</h1>
        <p className="text-muted-foreground">Book a session with your counselor or manage existing ones.</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle>Schedule a Session</CardTitle>
            <CardDescription>Select a date and time for your consultation.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center">
            <Calendar
              mode="single"
              selected={date}
              onSelect={setDate}
              className="rounded-md border shadow-sm mb-6"
            />
            <div className="w-full space-y-4">
              <Label className="text-sm font-semibold">Available Time Slots</Label>
              <div className="grid grid-cols-3 gap-2">
                {timeSlots.map(slot => (
                  <Button key={slot} variant="outline" size="sm" className="hover:bg-primary/10">
                    {slot}
                  </Button>
                ))}
              </div>
              <Button className="w-full mt-4" size="lg" onClick={handleBook}>Request Appointment</Button>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle className="text-lg">Your Counselor</CardTitle>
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

          <div className="space-y-4">
            <h3 className="text-xl font-bold text-secondary">Upcoming Appointments</h3>
            <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-xl">
              No upcoming appointments found.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Label({ children, className }: { children: React.ReactNode, className?: string }) {
  return <span className={className}>{children}</span>;
}
