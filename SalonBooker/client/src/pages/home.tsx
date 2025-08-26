import { Scissors, Sparkles, Clock, MapPin, Phone } from "lucide-react";
import ServiceCard from "@/components/service-card";
import BookingForm from "@/components/booking-form";
import { useQuery } from "@tanstack/react-query";
import type { Service } from "@shared/schema";

export default function Home() {
  const { data: services, isLoading } = useQuery<Service[]>({
    queryKey: ["/api/services"],
  });

  const scrollToBooking = () => {
    document.getElementById("booking")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="bg-salon-cream font-sans">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50" data-testid="header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <h1 className="text-2xl font-script font-bold text-salon-gold" data-testid="logo">
                Luxe Salon
              </h1>
            </div>
            <nav className="hidden md:flex space-x-8" data-testid="navigation">
              <a href="#services" className="text-salon-navy hover:text-salon-gold transition-colors" data-testid="nav-services">
                Services
              </a>
              <a href="#booking" className="text-salon-navy hover:text-salon-gold transition-colors" data-testid="nav-booking">
                Book Now
              </a>
              <a href="#contact" className="text-salon-navy hover:text-salon-gold transition-colors" data-testid="nav-contact">
                Contact
              </a>
              <a href="/owner" className="text-salon-navy hover:text-salon-gold transition-colors" data-testid="nav-owner">
                Owner Panel
              </a>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative bg-salon-navy text-white py-20" data-testid="hero-section">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30"
          style={{
            backgroundImage: "url('https://images.unsplash.com/photo-1560066984-138dadb4c035?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&h=800')",
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6" data-testid="hero-title">
            Your Beauty, <span className="text-salon-gold font-script">Our Passion</span>
          </h1>
          <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto" data-testid="hero-description">
            Experience luxury beauty treatments with our expert stylists. Book your perfect appointment today.
          </p>
          <button
            onClick={scrollToBooking}
            className="bg-salon-gold hover:bg-opacity-90 text-salon-navy px-8 py-4 rounded-full text-lg font-semibold transition-all transform hover:scale-105"
            data-testid="hero-cta-button"
          >
            Book Your Appointment
          </button>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-20 bg-white" data-testid="services-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-salon-navy mb-4" data-testid="services-title">
              Our Premium Services
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto" data-testid="services-description">
              From cutting-edge haircuts to rejuvenating facials, we offer comprehensive beauty solutions.
            </p>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8" data-testid="services-loading">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-salon-cream rounded-xl shadow-lg overflow-hidden animate-pulse">
                  <div className="w-full h-48 bg-gray-300" />
                  <div className="p-6">
                    <div className="h-6 bg-gray-300 rounded mb-2" />
                    <div className="h-4 bg-gray-300 rounded mb-3" />
                    <div className="flex justify-between items-center">
                      <div className="h-6 bg-gray-300 rounded w-20" />
                      <div className="h-4 bg-gray-300 rounded w-16" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8" data-testid="services-grid">
              {services?.map((service) => (
                <ServiceCard key={service.id} service={service} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Booking Section */}
      <section id="booking" className="py-20 bg-salon-cream" data-testid="booking-section">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-salon-navy mb-4" data-testid="booking-title">
              Book Your Appointment
            </h2>
            <p className="text-lg text-gray-600" data-testid="booking-description">
              Choose your service, pick a date and time that works for you
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-8">
            <BookingForm services={services || []} />
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 bg-white" data-testid="contact-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-salon-navy mb-4" data-testid="contact-title">
              Visit Our Salon
            </h2>
            <p className="text-lg text-gray-600" data-testid="contact-description">
              Experience luxury beauty treatments in our modern, welcoming space
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div>
              <img
                src="https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
                alt="Modern salon interior"
                className="rounded-xl shadow-lg w-full h-auto"
                data-testid="salon-interior-image"
              />
            </div>
            <div className="flex flex-col justify-center">
              <div className="space-y-6">
                <div className="flex items-start" data-testid="contact-location">
                  <MapPin className="text-salon-gold text-xl mr-4 mt-1" />
                  <div>
                    <h4 className="font-semibold text-salon-navy mb-1">Location</h4>
                    <p className="text-gray-600">
                      123 Beauty Boulevard
                      <br />
                      Luxury District, City 12345
                    </p>
                  </div>
                </div>
                <div className="flex items-start" data-testid="contact-phone">
                  <Phone className="text-salon-gold text-xl mr-4 mt-1" />
                  <div>
                    <h4 className="font-semibold text-salon-navy mb-1">Phone</h4>
                    <p className="text-gray-600">(555) 123-LUXE</p>
                  </div>
                </div>
                <div className="flex items-start" data-testid="contact-hours">
                  <Clock className="text-salon-gold text-xl mr-4 mt-1" />
                  <div>
                    <h4 className="font-semibold text-salon-navy mb-1">Hours</h4>
                    <p className="text-gray-600">
                      Monday - Friday: 9:00 AM - 8:00 PM
                      <br />
                      Saturday: 8:00 AM - 6:00 PM
                      <br />
                      Sunday: 10:00 AM - 5:00 PM
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-salon-navy text-white py-12" data-testid="footer">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <h3 className="text-2xl font-script font-bold text-salon-gold mb-4" data-testid="footer-logo">
                Luxe Salon
              </h3>
              <p className="text-gray-300 mb-4" data-testid="footer-description">
                Your premier destination for luxury beauty treatments and professional styling services.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4" data-testid="footer-links-title">Quick Links</h4>
              <ul className="space-y-2 text-gray-300">
                <li>
                  <a href="#services" className="hover:text-salon-gold transition-colors" data-testid="footer-link-services">
                    Services
                  </a>
                </li>
                <li>
                  <a href="#booking" className="hover:text-salon-gold transition-colors" data-testid="footer-link-booking">
                    Book Now
                  </a>
                </li>
                <li>
                  <a href="#contact" className="hover:text-salon-gold transition-colors" data-testid="footer-link-contact">
                    Contact
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4" data-testid="footer-contact-title">Contact Info</h4>
              <ul className="space-y-2 text-gray-300 text-sm" data-testid="footer-contact-info">
                <li>123 Beauty Boulevard</li>
                <li>Luxury District, City 12345</li>
                <li>(555) 123-LUXE</li>
                <li>info@luxesalon.com</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400" data-testid="footer-copyright">
            <p>&copy; 2024 Luxe Salon. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
