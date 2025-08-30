import { Question } from "@shared/schema";

interface QuestionCardProps {
  question: Question;
  selectedAnswer: string | null;
  onAnswerSelect: (answer: string) => void;
  questionNumber: number;
}

export function QuestionCard({ 
  question, 
  selectedAnswer, 
  onAnswerSelect, 
  questionNumber 
}: QuestionCardProps) {
  return (
    <div className="bg-card rounded-lg shadow-sm border border-border p-6">
      <div className="mb-6">
        <div className="flex items-start gap-3 mb-4">
          <span className="bg-primary text-primary-foreground rounded-full w-8 h-8 flex items-center justify-center text-sm font-semibold flex-shrink-0">
            {questionNumber}
          </span>
          <h2 className="text-lg font-medium text-foreground leading-relaxed">
            {question.question}
          </h2>
        </div>
      </div>

      <div className="space-y-3 ml-11">
        {Object.entries(question.options).map(([key, value]) => (
          <label 
            key={key}
            className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
              selectedAnswer === key
                ? 'border-primary bg-primary/5'
                : 'border-border hover:border-primary/50 hover:bg-accent/50'
            }`}
            data-testid={`option-${key.toLowerCase()}`}
          >
            <input 
              type="radio" 
              name={`question-${question.id}`}
              value={key}
              checked={selectedAnswer === key}
              onChange={() => onAnswerSelect(key)}
              className="sr-only"
            />
            <div className="w-6 h-6 border-2 border-muted-foreground rounded-full mr-3 flex items-center justify-center">
              <div className={`w-3 h-3 bg-primary rounded-full ${
                selectedAnswer === key ? '' : 'hidden'
              }`}></div>
            </div>
            <span className="font-medium text-foreground mr-3">{key}.</span>
            <span className="text-foreground">{value}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
