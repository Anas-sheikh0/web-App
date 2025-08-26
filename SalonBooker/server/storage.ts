import { type Service, type InsertService, type Appointment, type InsertAppointment, type Barber, type InsertBarber } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Services
  getServices(): Promise<Service[]>;
  getService(id: string): Promise<Service | undefined>;
  createService(service: InsertService): Promise<Service>;
  
  // Barbers
  getBarbers(): Promise<Barber[]>;
  getBarber(id: string): Promise<Barber | undefined>;
  createBarber(barber: InsertBarber): Promise<Barber>;
  updateBarber(id: string, barber: Partial<Barber>): Promise<Barber | undefined>;
  deleteBarber(id: string): Promise<boolean>;
  
  // Appointments
  getAppointments(): Promise<Appointment[]>;
  getAppointment(id: string): Promise<Appointment | undefined>;
  getAppointmentsByDate(date: string): Promise<Appointment[]>;
  createAppointment(appointment: InsertAppointment): Promise<Appointment>;
  updateAppointment(id: string, appointment: Partial<Appointment>): Promise<Appointment | undefined>;
  deleteAppointment(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private services: Map<string, Service>;
  private barbers: Map<string, Barber>;
  private appointments: Map<string, Appointment>;

  constructor() {
    this.services = new Map();
    this.barbers = new Map();
    this.appointments = new Map();
    this.initializeServices();
    this.initializeBarbers();
  }

  private initializeServices() {
    const defaultServices: InsertService[] = [
      {
        name: "Hair Cut & Styling",
        description: "Professional cuts and styling for all hair types",
        price: 4500, // $45.00 in cents
        duration: 60,
        category: "hair"
      },
      {
        name: "Premium Facial",
        description: "Deep cleansing and rejuvenating facial treatments",
        price: 7500, // $75.00 in cents
        duration: 75,
        category: "skincare"
      },
      {
        name: "Detan Treatment",
        description: "Remove tan and brighten your skin naturally",
        price: 3500, // $35.00 in cents
        duration: 45,
        category: "skincare"
      },
      {
        name: "Manicure & Pedicure",
        description: "Complete nail care and beautiful designs",
        price: 2500, // $25.00 in cents
        duration: 60,
        category: "nails"
      },
      {
        name: "Relaxation Massage",
        description: "Therapeutic massage for ultimate relaxation",
        price: 6000, // $60.00 in cents
        duration: 90,
        category: "wellness"
      },
      {
        name: "Hair Coloring",
        description: "Professional coloring and highlighting services",
        price: 8500, // $85.00 in cents
        duration: 120,
        category: "hair"
      }
    ];

    defaultServices.forEach(service => {
      this.createService(service);
    });
  }

  private initializeBarbers() {
    const defaultBarbers: InsertBarber[] = [
      {
        name: "Alex Johnson",
        specialties: ["Hair Cutting", "Styling", "Beard Trimming"],
        experience: "5 years of professional experience",
        isActive: "true"
      },
      {
        name: "Maria Rodriguez",
        specialties: ["Hair Coloring", "Highlights", "Perms"],
        experience: "8 years of professional experience",
        isActive: "true"
      },
      {
        name: "David Chen",
        specialties: ["Facial", "Skincare", "Massage"],
        experience: "3 years of professional experience",
        isActive: "true"
      },
      {
        name: "Sarah Williams",
        specialties: ["Nails", "Manicure", "Pedicure"],
        experience: "6 years of professional experience",
        isActive: "true"
      }
    ];

    defaultBarbers.forEach(barber => {
      this.createBarber(barber);
    });
  }

  // Services
  async getServices(): Promise<Service[]> {
    return Array.from(this.services.values());
  }

  async getService(id: string): Promise<Service | undefined> {
    return this.services.get(id);
  }

  async createService(insertService: InsertService): Promise<Service> {
    const id = randomUUID();
    const service: Service = { ...insertService, id };
    this.services.set(id, service);
    return service;
  }

  // Barbers
  async getBarbers(): Promise<Barber[]> {
    return Array.from(this.barbers.values());
  }

  async getBarber(id: string): Promise<Barber | undefined> {
    return this.barbers.get(id);
  }

  async createBarber(insertBarber: InsertBarber): Promise<Barber> {
    const id = randomUUID();
    const barber: Barber = {
      ...insertBarber,
      id,
      specialties: insertBarber.specialties || null,
      experience: insertBarber.experience || null,
      isActive: insertBarber.isActive || "true",
      createdAt: new Date()
    };
    this.barbers.set(id, barber);
    return barber;
  }

  async updateBarber(id: string, updates: Partial<Barber>): Promise<Barber | undefined> {
    const barber = this.barbers.get(id);
    if (!barber) return undefined;
    
    const updatedBarber = { ...barber, ...updates };
    this.barbers.set(id, updatedBarber);
    return updatedBarber;
  }

  async deleteBarber(id: string): Promise<boolean> {
    return this.barbers.delete(id);
  }

  // Appointments
  async getAppointments(): Promise<Appointment[]> {
    return Array.from(this.appointments.values());
  }

  async getAppointment(id: string): Promise<Appointment | undefined> {
    return this.appointments.get(id);
  }

  async getAppointmentsByDate(date: string): Promise<Appointment[]> {
    return Array.from(this.appointments.values()).filter(
      appointment => appointment.appointmentDate === date
    );
  }

  async createAppointment(insertAppointment: InsertAppointment): Promise<Appointment> {
    const id = randomUUID();
    const appointment: Appointment = {
      ...insertAppointment,
      id,
      notes: insertAppointment.notes || null,
      status: "pending",
      createdAt: new Date()
    };
    this.appointments.set(id, appointment);
    return appointment;
  }

  async updateAppointment(id: string, updates: Partial<Appointment>): Promise<Appointment | undefined> {
    const appointment = this.appointments.get(id);
    if (!appointment) return undefined;
    
    const updatedAppointment = { ...appointment, ...updates };
    this.appointments.set(id, updatedAppointment);
    return updatedAppointment;
  }

  async deleteAppointment(id: string): Promise<boolean> {
    return this.appointments.delete(id);
  }
}

export const storage = new MemStorage();
