import { useState, useEffect } from "react";
import { Clock } from "lucide-react";

interface QuizTimerProps {
  initialTime: number; // in seconds
  onTimeUp: () => void;
}

export function QuizTimer({ initialTime, onTimeUp }: QuizTimerProps) {
  const [timeLeft, setTimeLeft] = useState(initialTime);

  useEffect(() => {
    if (timeLeft <= 0) {
      onTimeUp();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, onTimeUp]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const isWarning = timeLeft <= 120; // Warning when 2 minutes or less

  return (
    <div className={`border-2 rounded-lg px-4 py-3 ${
      isWarning 
        ? 'bg-destructive/10 border-destructive timer-warning' 
        : 'bg-primary/10 border-primary'
    }`}>
      <div className="flex items-center gap-2">
        <Clock className={`w-5 h-5 ${isWarning ? 'text-destructive' : 'text-primary'}`} />
        <div className="text-center">
          <div className="text-sm text-muted-foreground">Time Remaining</div>
          <div className={`text-2xl font-bold font-mono ${
            isWarning ? 'text-destructive' : 'text-primary'
          }`} data-testid="timer-display">
            {minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
          </div>
        </div>
      </div>
    </div>
  );
}
