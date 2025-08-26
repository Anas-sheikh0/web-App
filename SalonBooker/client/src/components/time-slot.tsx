interface TimeSlotProps {
  time: string;
  isAvailable: boolean;
  isSelected: boolean;
  onSelect: () => void;
}

export default function TimeSlot({ time, isAvailable, isSelected, onSelect }: TimeSlotProps) {
  return (
    <button
      onClick={onSelect}
      disabled={!isAvailable}
      className={`p-3 border rounded-lg transition-all text-center font-medium ${
        !isAvailable
          ? "opacity-50 cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400"
          : isSelected
          ? "border-salon-gold bg-salon-gold bg-opacity-10 text-salon-navy"
          : "border-gray-200 hover:border-salon-gold hover:bg-salon-gold hover:bg-opacity-10 text-salon-navy"
      }`}
      data-testid={`time-slot-${time.replace(/[^a-zA-Z0-9]/g, "-")}`}
    >
      {!isAvailable ? `${time} (Booked)` : time}
    </button>
  );
}
