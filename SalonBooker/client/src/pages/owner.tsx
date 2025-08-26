import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, XCircle, Clock, User, Calendar, Phone, FileText, LogOut, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { ProtectedRoute } from "@/components/protected-route";
import BarberManagement from "@/components/barber-management";
import type { Appointment, Service } from "@shared/schema";

function OwnerPanel() {
  const [filter, setFilter] = useState<string>("all");
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { logout } = useAuth();
  const [, setLocation] = useLocation();

  const { data: appointments = [], isLoading: appointmentsLoading } = useQuery<Appointment[]>({
    queryKey: ["/api/appointments"],
  });

  const { data: services = [] } = useQuery<Service[]>({
    queryKey: ["/api/services"],
  });

  const updateAppointmentMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const response = await apiRequest("PATCH", `/api/appointments/${id}`, { status });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/appointments"] });
      toast({
        title: "Appointment Updated",
        description: "The appointment status has been updated successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Update Failed",
        description: error.message || "Please try again",
        variant: "destructive",
      });
    },
  });

  const handleLogout = () => {
    logout();
    toast({
      title: "Logged Out",
      description: "You have been successfully logged out.",
    });
    setLocation("/");
  };

  const getServiceName = (serviceId: string) => {
    const service = services.find(s => s.id === serviceId);
    return service?.name || "Unknown Service";
  };

  const getServicePrice = (serviceId: string) => {
    const service = services.find(s => s.id === serviceId);
    return service ? `$${(service.price / 100).toFixed(2)}` : "$0.00";
  };

  const filteredAppointments = appointments.filter(appointment => {
    if (filter === "all") return true;
    return appointment.status === filter;
  });

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { variant: "outline" as const, color: "text-yellow-600", icon: Clock },
      confirmed: { variant: "default" as const, color: "text-green-600", icon: CheckCircle2 },
      declined: { variant: "destructive" as const, color: "text-red-600", icon: XCircle },
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    const IconComponent = config.icon;
    
    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        <IconComponent className="w-3 h-3" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const handleStatusUpdate = (appointmentId: string, newStatus: string) => {
    updateAppointmentMutation.mutate({ id: appointmentId, status: newStatus });
  };

  const appointmentCounts = {
    all: appointments.length,
    pending: appointments.filter(apt => apt.status === "pending").length,
    confirmed: appointments.filter(apt => apt.status === "confirmed").length,
    declined: appointments.filter(apt => apt.status === "declined").length,
  };

  return (
    <div className="min-h-screen bg-salon-cream">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <h1 className="text-2xl font-script font-bold text-salon-gold" data-testid="owner-logo">
                Luxe Salon - Owner Panel
              </h1>
            </div>
            <nav className="flex items-center gap-4">
              <a 
                href="/" 
                className="text-salon-navy hover:text-salon-gold transition-colors"
                data-testid="nav-home"
              >
                ← Back to Home
              </a>
              <Button
                onClick={handleLogout}
                variant="outline"
                size="sm"
                className="text-salon-navy border-salon-navy hover:bg-salon-gold hover:text-salon-navy"
                data-testid="logout-button"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </nav>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="appointments" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="appointments" className="flex items-center gap-2" data-testid="tab-appointments">
              <Calendar className="w-4 h-4" />
              Appointments
            </TabsTrigger>
            <TabsTrigger value="team" className="flex items-center gap-2" data-testid="tab-team">
              <Users className="w-4 h-4" />
              Team Management
            </TabsTrigger>
          </TabsList>

          <TabsContent value="appointments" className="space-y-6 mt-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setFilter("all")} data-testid="stats-all">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Appointments</CardTitle>
              <Calendar className="h-4 w-4 text-salon-gold" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-salon-navy">{appointmentCounts.all}</div>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setFilter("pending")} data-testid="stats-pending">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending</CardTitle>
              <Clock className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{appointmentCounts.pending}</div>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setFilter("confirmed")} data-testid="stats-confirmed">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Confirmed</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{appointmentCounts.confirmed}</div>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setFilter("declined")} data-testid="stats-declined">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Declined</CardTitle>
              <XCircle className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{appointmentCounts.declined}</div>
            </CardContent>
          </Card>
        </div>

        {/* Filter Tabs */}
        <div className="flex space-x-1 p-1 bg-gray-100 rounded-lg mb-6 w-fit">
          {[
            { key: "all", label: "All" },
            { key: "pending", label: "Pending" },
            { key: "confirmed", label: "Confirmed" },
            { key: "declined", label: "Declined" }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                filter === tab.key
                  ? "bg-white text-salon-navy shadow-sm"
                  : "text-gray-600 hover:text-salon-navy"
              }`}
              data-testid={`filter-${tab.key}`}
            >
              {tab.label} ({appointmentCounts[tab.key as keyof typeof appointmentCounts]})
            </button>
          ))}
        </div>

        {/* Appointments List */}
        <div className="space-y-4" data-testid="appointments-list">
          {appointmentsLoading ? (
            <div className="grid gap-4">
              {[...Array(3)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div className="space-y-2">
                        <div className="h-4 bg-gray-300 rounded w-48" />
                        <div className="h-3 bg-gray-300 rounded w-32" />
                      </div>
                      <div className="h-6 bg-gray-300 rounded w-20" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredAppointments.length === 0 ? (
            <Card data-testid="no-appointments">
              <CardContent className="p-8 text-center">
                <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">
                  {filter === "all" ? "No appointments yet" : `No ${filter} appointments`}
                </p>
              </CardContent>
            </Card>
          ) : (
            filteredAppointments.map((appointment) => (
              <Card key={appointment.id} className="hover:shadow-md transition-shadow" data-testid={`appointment-${appointment.id}`}>
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-salon-navy" data-testid={`appointment-service-${appointment.id}`}>
                          {getServiceName(appointment.serviceId)}
                        </h3>
                        {getStatusBadge(appointment.status)}
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                        <div className="flex items-center gap-2" data-testid={`appointment-customer-${appointment.id}`}>
                          <User className="h-4 w-4 text-salon-gold" />
                          <span>{appointment.customerFirstName} {appointment.customerLastName}</span>
                        </div>
                        
                        <div className="flex items-center gap-2" data-testid={`appointment-phone-${appointment.id}`}>
                          <Phone className="h-4 w-4 text-salon-gold" />
                          <span>{appointment.customerPhone}</span>
                        </div>
                        
                        <div className="flex items-center gap-2" data-testid={`appointment-datetime-${appointment.id}`}>
                          <Calendar className="h-4 w-4 text-salon-gold" />
                          <span>
                            {new Date(appointment.appointmentDate).toLocaleDateString()} at {appointment.appointmentTime}
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-salon-navy" data-testid={`appointment-price-${appointment.id}`}>
                            {getServicePrice(appointment.serviceId)}
                          </span>
                        </div>
                      </div>
                      
                      {appointment.notes && (
                        <div className="mt-3 p-3 bg-gray-50 rounded-md">
                          <div className="flex items-start gap-2">
                            <FileText className="h-4 w-4 text-salon-gold mt-0.5" />
                            <div>
                              <span className="text-sm font-medium text-gray-700">Notes:</span>
                              <p className="text-sm text-gray-600 mt-1" data-testid={`appointment-notes-${appointment.id}`}>
                                {appointment.notes}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {appointment.status === "pending" && (
                    <div className="flex gap-3 mt-4" data-testid={`appointment-actions-${appointment.id}`}>
                      <Button
                        onClick={() => handleStatusUpdate(appointment.id, "confirmed")}
                        disabled={updateAppointmentMutation.isPending}
                        className="bg-green-600 hover:bg-green-700 text-white"
                        data-testid={`confirm-${appointment.id}`}
                      >
                        <CheckCircle2 className="w-4 h-4 mr-2" />
                        Accept
                      </Button>
                      <Button
                        onClick={() => handleStatusUpdate(appointment.id, "declined")}
                        disabled={updateAppointmentMutation.isPending}
                        variant="destructive"
                        data-testid={`decline-${appointment.id}`}
                      >
                        <XCircle className="w-4 h-4 mr-2" />
                        Decline
                      </Button>
                    </div>
                  )}
                  
                  {appointment.status !== "pending" && (
                    <div className="flex gap-3 mt-4">
                      <Button
                        onClick={() => handleStatusUpdate(appointment.id, "pending")}
                        disabled={updateAppointmentMutation.isPending}
                        variant="outline"
                        size="sm"
                        data-testid={`reset-${appointment.id}`}
                      >
                        Reset to Pending
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
          </TabsContent>

          <TabsContent value="team" className="space-y-6 mt-6">
            <BarberManagement />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

export default function Owner() {
  return (
    <ProtectedRoute>
      <OwnerPanel />
    </ProtectedRoute>
  );
}