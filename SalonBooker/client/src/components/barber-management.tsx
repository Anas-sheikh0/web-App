import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Edit2, Trash2, User, Award, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertBarberSchema } from "@shared/schema";
import type { Barber, InsertBarber } from "@shared/schema";

export default function BarberManagement() {
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingBarber, setEditingBarber] = useState<Barber | null>(null);
  const [specialtyInput, setSpecialtyInput] = useState("");
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: barbers = [], isLoading } = useQuery<Barber[]>({
    queryKey: ["/api/barbers"],
  });

  const form = useForm<InsertBarber>({
    resolver: zodResolver(insertBarberSchema),
    defaultValues: {
      name: "",
      specialties: [],
      experience: "",
      isActive: "true",
    },
  });

  const createBarberMutation = useMutation({
    mutationFn: async (data: InsertBarber) => {
      const response = await apiRequest("POST", "/api/barbers", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/barbers"] });
      toast({
        title: "Barber Added",
        description: "New barber has been added successfully.",
      });
      setShowAddDialog(false);
      form.reset();
      setSpecialtyInput("");
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Add Barber",
        description: error.message || "Please try again",
        variant: "destructive",
      });
    },
  });

  const updateBarberMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Barber> }) => {
      const response = await apiRequest("PATCH", `/api/barbers/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/barbers"] });
      toast({
        title: "Barber Updated",
        description: "Barber information has been updated successfully.",
      });
      setEditingBarber(null);
      form.reset();
      setSpecialtyInput("");
    },
    onError: (error: any) => {
      toast({
        title: "Update Failed",
        description: error.message || "Please try again",
        variant: "destructive",
      });
    },
  });

  const deleteBarberMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/barbers/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/barbers"] });
      toast({
        title: "Barber Removed",
        description: "Barber has been removed from the team.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Delete Failed",
        description: error.message || "Please try again",
        variant: "destructive",
      });
    },
  });

  const toggleBarberStatus = (barber: Barber) => {
    const newStatus = barber.isActive === "true" ? "false" : "true";
    updateBarberMutation.mutate({
      id: barber.id,
      data: { isActive: newStatus }
    });
  };

  const handleEdit = (barber: Barber) => {
    setEditingBarber(barber);
    form.setValue("name", barber.name);
    form.setValue("experience", barber.experience || "");
    form.setValue("specialties", barber.specialties || []);
    form.setValue("isActive", barber.isActive);
    setSpecialtyInput("");
    setShowAddDialog(true);
  };

  const handleSubmit = (data: InsertBarber) => {
    if (editingBarber) {
      updateBarberMutation.mutate({
        id: editingBarber.id,
        data
      });
    } else {
      createBarberMutation.mutate(data);
    }
  };

  const addSpecialty = () => {
    if (specialtyInput.trim() && !form.getValues("specialties")?.includes(specialtyInput.trim())) {
      const currentSpecialties = form.getValues("specialties") || [];
      form.setValue("specialties", [...currentSpecialties, specialtyInput.trim()]);
      setSpecialtyInput("");
    }
  };

  const removeSpecialty = (specialtyToRemove: string) => {
    const currentSpecialties = form.getValues("specialties") || [];
    form.setValue("specialties", currentSpecialties.filter(s => s !== specialtyToRemove));
  };

  const closeDialog = () => {
    setShowAddDialog(false);
    setEditingBarber(null);
    form.reset();
    setSpecialtyInput("");
  };

  if (isLoading) {
    return <div>Loading barbers...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-salon-navy">Team Management</h2>
        <Button 
          onClick={() => setShowAddDialog(true)}
          className="bg-salon-gold hover:bg-opacity-90 text-salon-navy"
          data-testid="add-barber-button"
        >
          <Plus className="mr-2 w-4 h-4" />
          Add Team Member
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {barbers.map((barber) => (
          <Card key={barber.id} className={`${barber.isActive === "false" ? "opacity-60" : ""}`}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center">
                  <User className="mr-2 w-5 h-5 text-salon-gold" />
                  {barber.name}
                </div>
                <Badge variant={barber.isActive === "true" ? "default" : "secondary"}>
                  {barber.isActive === "true" ? "Active" : "Inactive"}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {barber.experience && (
                <div className="flex items-center text-sm text-gray-600">
                  <Award className="mr-2 w-4 h-4" />
                  {barber.experience}
                </div>
              )}
              
              {barber.specialties && barber.specialties.length > 0 && (
                <div>
                  <div className="text-sm font-medium text-salon-navy mb-2">Specialties:</div>
                  <div className="flex flex-wrap gap-2">
                    {barber.specialties.map((specialty, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {specialty}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleEdit(barber)}
                  data-testid={`edit-barber-${barber.id}`}
                >
                  <Edit2 className="w-4 h-4" />
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => toggleBarberStatus(barber)}
                  data-testid={`toggle-barber-${barber.id}`}
                >
                  {barber.isActive === "true" ? (
                    <XCircle className="w-4 h-4 text-red-500" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                  )}
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => deleteBarberMutation.mutate(barber.id)}
                  className="text-red-600 hover:text-red-700"
                  data-testid={`delete-barber-${barber.id}`}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={showAddDialog} onOpenChange={closeDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingBarber ? "Edit Team Member" : "Add New Team Member"}
            </DialogTitle>
          </DialogHeader>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter name" {...field} data-testid="input-barber-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="experience"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Experience</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="e.g., 5 years of professional experience"
                        {...field}
                        value={field.value || ""}
                        data-testid="input-barber-experience"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div>
                <FormLabel>Specialties</FormLabel>
                <div className="flex gap-2 mt-2">
                  <Input
                    placeholder="Add specialty"
                    value={specialtyInput}
                    onChange={(e) => setSpecialtyInput(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addSpecialty())}
                    data-testid="input-specialty"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={addSpecialty}
                    data-testid="add-specialty-button"
                  >
                    Add
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {form.watch("specialties")?.map((specialty, index) => (
                    <Badge
                      key={index}
                      variant="secondary"
                      className="cursor-pointer"
                      onClick={() => removeSpecialty(specialty)}
                    >
                      {specialty} ×
                    </Badge>
                  ))}
                </div>
              </div>
              
              <div className="flex gap-2">
                <Button
                  type="submit"
                  className="flex-1 bg-salon-gold hover:bg-opacity-90 text-salon-navy"
                  disabled={createBarberMutation.isPending || updateBarberMutation.isPending}
                  data-testid="save-barber-button"
                >
                  {editingBarber ? "Update" : "Add"} Team Member
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={closeDialog}
                  data-testid="cancel-barber-button"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}