import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Scissors, Calendar, Clock, User, Check, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertAppointmentSchema } from "@shared/schema";
import type { Service, Appointment, InsertAppointment, Barber } from "@shared/schema";
import TimeSlot from "./time-slot";

interface BookingFormProps {
  services: Service[];
}

const timeSlots = [
  "9:00 AM", "9:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM",
  "12:00 PM", "12:30 PM", "1:00 PM", "1:30 PM", "2:00 PM", "2:30 PM",
  "3:00 PM", "3:30 PM", "4:00 PM", "4:30 PM", "5:00 PM", "5:30 PM"
];

export default function BookingForm({ services }: BookingFormProps) {
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedBarber, setSelectedBarber] = useState<Barber | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [showForm, setShowForm] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [confirmedAppointment, setConfirmedAppointment] = useState<Appointment | null>(null);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get all barbers
  const { data: barbers = [] } = useQuery<Barber[]>({
    queryKey: ["/api/barbers"],
  });

  // Get appointments for selected date to check availability
  const { data: existingAppointments = [] } = useQuery<Appointment[]>({
    queryKey: ["/api/appointments/date", selectedDate],
    enabled: !!selectedDate,
  });

  const form = useForm<InsertAppointment>({
    resolver: zodResolver(insertAppointmentSchema),
    defaultValues: {
      serviceId: "",
      barberId: "",
      customerFirstName: "",
      customerLastName: "",
      customerPhone: "",
      appointmentDate: "",
      appointmentTime: "",
      notes: "",
    },
  });

  const createAppointmentMutation = useMutation({
    mutationFn: async (data: InsertAppointment) => {
      const response = await apiRequest("POST", "/api/appointments", data);
      return response.json();
    },
    onSuccess: (appointment: Appointment) => {
      setConfirmedAppointment(appointment);
      setShowConfirmation(true);
      setShowForm(false);
      form.reset();
      setSelectedService(null);
      setSelectedBarber(null);
      setSelectedDate("");
      setSelectedTime("");
      toast({
        title: "Appointment Booked!",
        description: "Your appointment has been successfully scheduled.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/appointments"] });
    },
    onError: (error: any) => {
      toast({
        title: "Booking Failed",
        description: error.message || "Please try again",
        variant: "destructive",
      });
    },
  });

  // Generate next 14 days for date selection
  const generateDates = () => {
    const dates = [];
    const today = new Date();
    
    for (let i = 0; i < 14; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      dates.push(date);
    }
    
    return dates;
  };

  const handleServiceSelect = (service: Service) => {
    setSelectedService(service);
    setSelectedBarber(null);
    setSelectedDate("");
    setSelectedTime("");
    form.setValue("serviceId", service.id);
    form.setValue("barberId", "");
  };

  const handleBarberSelect = (barber: Barber) => {
    setSelectedBarber(barber);
    setSelectedDate("");
    setSelectedTime("");
    form.setValue("barberId", barber.id);
  };

  const handleDateSelect = (date: string) => {
    setSelectedDate(date);
    setSelectedTime("");
    form.setValue("appointmentDate", date);
  };

  const handleTimeSelect = (time: string) => {
    setSelectedTime(time);
    setShowForm(true);
    form.setValue("appointmentTime", time);
  };

  const isTimeSlotAvailable = (time: string) => {
    if (!selectedBarber) return false;
    return !existingAppointments.some(apt => 
      apt.barberId === selectedBarber.id && apt.appointmentTime === time
    );
  };

  const onSubmit = (data: InsertAppointment) => {
    createAppointmentMutation.mutate(data);
  };

  const dates = generateDates();

  return (
    <>
      {/* Service Selection */}
      <div className="mb-8" data-testid="service-selection">
        <h3 className="text-xl font-semibold text-salon-navy mb-4">
          <Scissors className="inline mr-2 text-salon-gold" />
          Select Service
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {services.map((service) => (
            <button
              key={service.id}
              onClick={() => handleServiceSelect(service)}
              className={`p-4 border-2 rounded-lg transition-all text-left ${
                selectedService?.id === service.id
                  ? "border-salon-gold bg-salon-gold bg-opacity-10"
                  : "border-gray-200 hover:border-salon-gold hover:bg-salon-gold hover:bg-opacity-10"
              }`}
              data-testid={`service-button-${service.id}`}
              data-service-id={service.id}
            >
              <div className="font-semibold text-salon-navy">{service.name}</div>
              <div className="text-sm text-gray-500">
                {service.duration} min • From ${(service.price / 100).toFixed(2)}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Barber Selection */}
      {selectedService && (
        <div className="mb-8" data-testid="barber-selection">
          <h3 className="text-xl font-semibold text-salon-navy mb-4">
            <UserCheck className="inline mr-2 text-salon-gold" />
            Choose Your Stylist
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {barbers.filter(barber => barber.isActive === "true").map((barber) => (
              <button
                key={barber.id}
                onClick={() => handleBarberSelect(barber)}
                className={`p-4 border-2 rounded-lg transition-all text-left ${
                  selectedBarber?.id === barber.id
                    ? "border-salon-gold bg-salon-gold bg-opacity-10"
                    : "border-gray-200 hover:border-salon-gold hover:bg-salon-gold hover:bg-opacity-10"
                }`}
                data-testid={`barber-button-${barber.id}`}
                data-barber-id={barber.id}
              >
                <div className="font-semibold text-salon-navy">{barber.name}</div>
                <div className="text-sm text-gray-500 mt-1">
                  {barber.experience}
                </div>
                {barber.specialties && barber.specialties.length > 0 && (
                  <div className="text-xs text-salon-gold mt-2">
                    Specializes in: {barber.specialties.join(", ")}
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Date Selection */}
      {selectedBarber && (
        <div className="mb-8" data-testid="date-selection">
          <h3 className="text-xl font-semibold text-salon-navy mb-4">
            <Calendar className="inline mr-2 text-salon-gold" />
            Choose Date
          </h3>
          <div className="grid grid-cols-7 gap-2">
            {dates.map((date) => {
              const dateStr = date.toISOString().split('T')[0];
              const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
              const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
              
              return (
                <button
                  key={dateStr}
                  onClick={() => handleDateSelect(dateStr)}
                  className={`p-3 border rounded-lg transition-all text-center ${
                    selectedDate === dateStr
                      ? "border-salon-gold bg-salon-gold bg-opacity-10"
                      : "border-gray-200 hover:border-salon-gold hover:bg-salon-gold hover:bg-opacity-10"
                  }`}
                  data-testid={`date-button-${dateStr}`}
                >
                  <div className="text-xs text-gray-500 mb-1">{dayNames[date.getDay()]}</div>
                  <div className="font-semibold text-salon-navy">{date.getDate()}</div>
                  <div className="text-xs text-gray-500">{monthNames[date.getMonth()]}</div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Time Selection */}
      {selectedDate && (
        <div className="mb-8" data-testid="time-selection">
          <h3 className="text-xl font-semibold text-salon-navy mb-4">
            <Clock className="inline mr-2 text-salon-gold" />
            Available Times
          </h3>
          <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
            {timeSlots.map((time) => (
              <TimeSlot
                key={time}
                time={time}
                isAvailable={isTimeSlotAvailable(time)}
                isSelected={selectedTime === time}
                onSelect={() => handleTimeSelect(time)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Customer Details Form */}
      {showForm && selectedService && (
        <div data-testid="customer-form">
          <h3 className="text-xl font-semibold text-salon-navy mb-4">
            <User className="inline mr-2 text-salon-gold" />
            Your Details
          </h3>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="customerFirstName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>First Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter your first name" {...field} data-testid="input-first-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="customerLastName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Last Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter your last name" {...field} data-testid="input-last-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="customerPhone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number</FormLabel>
                      <FormControl>
                        <Input placeholder="(555) 123-4567" {...field} data-testid="input-phone" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Special Requests (Optional)</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Any special requests or notes..." {...field} data-testid="textarea-notes" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Booking Summary */}
              <div className="p-6 bg-salon-cream rounded-lg" data-testid="booking-summary">
                <h4 className="font-semibold text-salon-navy mb-4">Booking Summary</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Service:</span>
                    <span className="font-medium" data-testid="summary-service">{selectedService.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Stylist:</span>
                    <span className="font-medium" data-testid="summary-barber">{selectedBarber?.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Date:</span>
                    <span className="font-medium" data-testid="summary-date">
                      {new Date(selectedDate).toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Time:</span>
                    <span className="font-medium" data-testid="summary-time">{selectedTime}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Duration:</span>
                    <span className="font-medium" data-testid="summary-duration">{selectedService.duration} minutes</span>
                  </div>
                  <div className="flex justify-between border-t pt-2 mt-2">
                    <span className="font-semibold">Total Price:</span>
                    <span className="font-bold text-salon-gold text-lg" data-testid="summary-price">
                      ${(selectedService.price / 100).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              <Button 
                type="submit" 
                disabled={createAppointmentMutation.isPending}
                className="w-full bg-salon-gold hover:bg-opacity-90 text-salon-navy font-semibold py-4 px-8 rounded-lg transition-all transform hover:scale-105"
                data-testid="book-appointment-button"
              >
                <Check className="mr-2" />
                {createAppointmentMutation.isPending ? "Booking..." : "Book Appointment"}
              </Button>
            </form>
          </Form>
        </div>
      )}

      {/* Confirmation Modal */}
      <Dialog open={showConfirmation} onOpenChange={setShowConfirmation}>
        <DialogContent className="sm:max-w-md" data-testid="confirmation-modal">
          <DialogHeader>
            <DialogTitle className="text-center">
              <div className="mb-6">
                <div className="w-16 h-16 bg-salon-gold rounded-full flex items-center justify-center mx-auto mb-4">
                  <Check className="text-salon-navy text-2xl" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-salon-navy mb-4">Booking Confirmed!</h3>
            </DialogTitle>
          </DialogHeader>
          
          {confirmedAppointment && (
            <div className="space-y-4">
              <p className="text-gray-600 text-center" data-testid="confirmation-message">
                Your appointment has been successfully booked. We've sent a confirmation email with all the details.
              </p>
              
              <div className="bg-salon-cream p-4 rounded-lg">
                <div className="text-sm space-y-1">
                  <div data-testid="confirmation-number">
                    <strong>Confirmation #:</strong> {confirmedAppointment.id.slice(0, 8).toUpperCase()}
                  </div>
                  <div data-testid="confirmation-service">
                    <strong>Service:</strong> {selectedService?.name}
                  </div>
                  <div data-testid="confirmation-datetime">
                    <strong>Date & Time:</strong> {new Date(confirmedAppointment.appointmentDate).toLocaleDateString()} at {confirmedAppointment.appointmentTime}
                  </div>
                </div>
              </div>
              
              <Button
                onClick={() => setShowConfirmation(false)}
                className="w-full bg-salon-gold hover:bg-opacity-90 text-salon-navy font-semibold py-3 px-8 rounded-lg transition-all"
                data-testid="confirmation-close-button"
              >
                Perfect!
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
