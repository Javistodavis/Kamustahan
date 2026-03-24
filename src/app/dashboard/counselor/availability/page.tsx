"use client"

import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { db } from '@/lib/db';
import { toast } from '@/hooks/use-toast';
import { Toaster } from '@/components/ui/toaster';

const DEFAULT_SLOTS = [
  "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM", 
  "11:00 AM", "11:30 AM", "01:30 PM", "02:00 PM", 
  "02:30 PM", "03:00 PM", "03:30 PM", "04:00 PM", "04:30 PM"
];

export default function CounselorAvailabilityPage() {
  // Initialize with today's date
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [selectedSlots, setSelectedSlots] = useState<string[]>([]);
  const [counselorId, setCounselorId] = useState<string>('');

  useEffect(() => {
    const id = localStorage.getItem('userId') || 'c1';
    setCounselorId(id);
    loadAvailability(id, new Date());
  }, []);

  const loadAvailability = (id: string, selectedDate: Date) => {
    const dayStr = selectedDate.toISOString().split('T')[0];
    const availability = db.getAvailability(id).find(a => a.day === dayStr);
    setSelectedSlots(availability?.slots || []);
  };

  const handleDateSelect = (newDate: Date | undefined) => {
    setDate(newDate);
    if (newDate) {
      loadAvailability(counselorId, newDate);
    }
  };

  const toggleSlot = (slot: string) => {
    setSelectedSlots(prev => 
      prev.includes(slot) ? prev.filter(s => s !== slot) : [...prev, slot]
    );
  };

  const handleSave = () => {
    if (!date) return;
    const dayStr = date.toISOString().split('T')[0];
    db.updateAvailability(counselorId, dayStr, selectedSlots);
    toast({
      title: "Availability Updated",
      description: `Your slots for ${date.toLocaleDateString()} have been saved.`,
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 p-6 md:p-12 lg:p-16">
      <Toaster />
      <div className="space-y-1">
        <h1 className="text-3xl font-bold text-secondary">Manage Availability</h1>
        <p className="text-muted-foreground">Select a date and check the time slots you are available for students.</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <Card className="shadow-2xl border-none bg-white">
          <CardHeader>
            <CardTitle>Select Date</CardTitle>
          </CardHeader>
          <CardContent className="flex justify-center p-4 md:p-8 overflow-hidden">
            <Calendar
              mode="single"
              selected={date}
              onSelect={handleDateSelect}
              className="w-full border-none shadow-none p-0"
            />
          </CardContent>
        </Card>

        <Card className="shadow-2xl border-none bg-white">
          <CardHeader>
            <CardTitle>Available Slots</CardTitle>
            <CardDescription>
              {date ? `Set availability for ${date.toLocaleDateString()}` : 'Please select a date first'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 p-8">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {DEFAULT_SLOTS.map(slot => (
                <div key={slot} className="flex items-center space-x-2">
                  <Checkbox 
                    id={slot} 
                    checked={selectedSlots.includes(slot)}
                    onCheckedChange={() => toggleSlot(slot)}
                  />
                  <Label htmlFor={slot} className="text-sm cursor-pointer font-medium">{slot}</Label>
                </div>
              ))}
            </div>
            <Button className="w-full mt-4 h-14 text-lg font-bold rounded-xl shadow-lg" onClick={handleSave} disabled={!date}>
              Save Availability
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
