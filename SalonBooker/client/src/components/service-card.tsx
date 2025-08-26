import { Scissors, Sparkles, Sun, Palette, Hand, Waves } from "lucide-react";
import type { Service } from "@shared/schema";

interface ServiceCardProps {
  service: Service;
}

const serviceIcons: Record<string, any> = {
  hair: Scissors,
  skincare: Sparkles,
  nails: Hand,
  wellness: Waves,
};

const serviceImages: Record<string, string> = {
  "Hair Cut & Styling": "https://pixabay.com/get/g8a188aad34fa99ff04a8b1289cf695f7a7b6346d60497534477904721473d2454827c5b41e8ad7987a1d33d17f4e5697fbc988d7187419ecde5bfb9263e38a68_1280.jpg",
  "Premium Facial": "https://images.unsplash.com/photo-1515377905703-c4788e51af15?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=250",
  "Detan Treatment": "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=250",
  "Manicure & Pedicure": "https://images.unsplash.com/photo-1604902396830-aca29e19b067?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=250",
  "Relaxation Massage": "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=250",
  "Hair Coloring": "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=250",
};

export default function ServiceCard({ service }: ServiceCardProps) {
  const Icon = serviceIcons[service.category] || Scissors;
  
  const scrollToBooking = () => {
    document.getElementById("booking")?.scrollIntoView({ behavior: "smooth" });
    // Add a small delay to ensure the form is rendered
    setTimeout(() => {
      const serviceBtn = document.querySelector(`[data-service-id="${service.id}"]`) as HTMLButtonElement;
      if (serviceBtn) {
        serviceBtn.click();
      }
    }, 500);
  };

  return (
    <div
      className="bg-salon-cream rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all transform hover:scale-105 cursor-pointer"
      onClick={scrollToBooking}
      data-testid={`service-card-${service.id}`}
    >
      <img
        src={serviceImages[service.name] || serviceImages["Hair Cut & Styling"]}
        alt={service.name}
        className="w-full h-48 object-cover"
        data-testid={`service-image-${service.id}`}
      />
      <div className="p-6">
        <h3 className="text-xl font-semibold text-salon-navy mb-2" data-testid={`service-name-${service.id}`}>
          {service.name}
        </h3>
        <p className="text-gray-600 mb-3" data-testid={`service-description-${service.id}`}>
          {service.description}
        </p>
        <div className="flex justify-between items-center">
          <span className="text-salon-gold font-bold text-lg" data-testid={`service-price-${service.id}`}>
            From ${(service.price / 100).toFixed(2)}
          </span>
          <span className="text-sm text-gray-500" data-testid={`service-duration-${service.id}`}>
            {service.duration} min
          </span>
        </div>
      </div>
    </div>
  );
}
