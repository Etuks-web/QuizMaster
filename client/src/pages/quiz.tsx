import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Eye, Check, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { QuizTimer } from "@/components/quiz-timer";
import { QuestionCard } from "@/components/question-card";
import { QUIZ_QUESTIONS } from "@/lib/questions";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const QUIZ_TIME = 600; // 10 minutes in seconds

export default function Quiz() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [studentName, setStudentName] = useState("");
  const [quizStarted, setQuizStarted] = useState(false);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [isSubmitDialogOpen, setIsSubmitDialogOpen] = useState(false);

  const submitMutation = useMutation({
    mutationFn: async (submissionData: any) => {
      return apiRequest("POST", "/api/quiz/submit", submissionData);
    },
    onSuccess: () => {
      toast({
        title: "Quiz Submitted",
        description: "Your quiz has been submitted successfully!",
      });
      setLocation("/results");
    },
    onError: () => {
      toast({
        title: "Submission Failed",
        description: "Failed to submit quiz. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleStartQuiz = () => {
    if (!studentName.trim()) {
      toast({
        title: "Name Required",
        description: "Please enter your name to start the quiz.",
        variant: "destructive",
      });
      return;
    }
    setQuizStarted(true);
    setStartTime(Date.now());
  };

  const handleAnswerSelect = (answer: string) => {
    setAnswers(prev => ({
      ...prev,
      [QUIZ_QUESTIONS[currentQuestion].id]: answer
    }));
  };

  const handleSubmit = () => {
    if (!startTime) return;

    const timeTaken = Math.floor((Date.now() - startTime) / 1000);
    const score = calculateScore();

    const submissionData = {
      studentName,
      answers,
      score,
      totalQuestions: QUIZ_QUESTIONS.length,
      timeTaken,
    };

    submitMutation.mutate(submissionData);
  };

  const handleTimeUp = () => {
    toast({
      title: "Time's Up!",
      description: "Your quiz has been automatically submitted.",
      variant: "destructive",
    });
    handleSubmit();
  };

  const calculateScore = () => {
    return QUIZ_QUESTIONS.reduce((score, question) => {
      return answers[question.id] === question.correctAnswer ? score + 1 : score;
    }, 0);
  };

  const nextQuestion = () => {
    if (currentQuestion < QUIZ_QUESTIONS.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const prevQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const goToQuestion = (index: number) => {
    setCurrentQuestion(index);
  };

  const answeredQuestions = Object.keys(answers).length;
  const progressPercent = (answeredQuestions / QUIZ_QUESTIONS.length) * 100;

  if (!quizStarted) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-md">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center mb-6">
              <h1 className="text-3xl font-bold text-foreground mb-2">General Knowledge Quiz</h1>
              <p className="text-muted-foreground">Test your knowledge with 20 multiple-choice questions</p>
            </div>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="student-name">Your Name</Label>
                <Input
                  id="student-name"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Enter your full name"
                  data-testid="input-student-name"
                />
              </div>
              
              <div className="bg-muted/30 rounded-lg p-4">
                <h3 className="font-medium text-foreground mb-2">Quiz Instructions:</h3>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• 20 multiple-choice questions</li>
                  <li>• 10 minutes time limit</li>
                  <li>• Auto-submit when time expires</li>
                  <li>• Choose the best answer for each question</li>
                </ul>
              </div>
              
              <Button 
                onClick={handleStartQuiz} 
                className="w-full"
                data-testid="button-start-quiz"
              >
                Start Quiz
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Quiz Header */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">General Knowledge</h1>
              <p className="text-muted-foreground">Answer all 20 questions within the time limit</p>
            </div>
            
            <div className="flex items-center gap-4">
              <QuizTimer initialTime={QUIZ_TIME} onTimeUp={handleTimeUp} />
              
              <div className="text-center">
                <div className="text-sm text-muted-foreground">Progress</div>
                <div className="text-lg font-semibold" data-testid="text-progress">
                  {currentQuestion + 1} of {QUIZ_QUESTIONS.length}
                </div>
              </div>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="mt-4">
            <div className="w-full bg-muted rounded-full h-2">
              <div 
                className="bg-primary h-2 rounded-full transition-all duration-300" 
                style={{ width: `${progressPercent}%` }}
                data-testid="progress-bar"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Current Question */}
      <QuestionCard
        question={QUIZ_QUESTIONS[currentQuestion]}
        selectedAnswer={answers[QUIZ_QUESTIONS[currentQuestion].id] || null}
        onAnswerSelect={handleAnswerSelect}
        questionNumber={currentQuestion + 1}
      />

      {/* Navigation */}
      <Card className="mt-8">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
            <div className="flex gap-3">
              <Button 
                variant="secondary" 
                onClick={prevQuestion}
                disabled={currentQuestion === 0}
                data-testid="button-previous"
              >
                <ChevronLeft className="w-4 h-4 mr-2" />
                Previous
              </Button>
              <Button 
                variant="outline" 
                onClick={nextQuestion}
                disabled={currentQuestion === QUIZ_QUESTIONS.length - 1}
                data-testid="button-next"
              >
                Next
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </div>

            <div className="flex gap-3">
              <Dialog open={isReviewOpen} onOpenChange={setIsReviewOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" data-testid="button-review">
                    <Eye className="w-4 h-4 mr-2" />
                    Review Answers
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Review Your Answers</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    {QUIZ_QUESTIONS.map((question, index) => (
                      <div 
                        key={question.id} 
                        className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                          answers[question.id] 
                            ? 'border-primary bg-primary/5' 
                            : 'border-border hover:bg-accent/50'
                        }`}
                        onClick={() => {
                          goToQuestion(index);
                          setIsReviewOpen(false);
                        }}
                      >
                        <div className="flex items-start gap-3">
                          <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm font-semibold flex-shrink-0">
                            {index + 1}
                          </span>
                          <div className="flex-1">
                            <p className="font-medium text-sm">{question.question}</p>
                            {answers[question.id] && (
                              <p className="text-sm text-muted-foreground mt-1">
                                Selected: {answers[question.id]}. {question.options[answers[question.id] as keyof typeof question.options]}
                              </p>
                            )}
                          </div>
                          <div className={`w-4 h-4 rounded-full ${
                            answers[question.id] ? 'bg-primary' : 'border-2 border-muted-foreground'
                          }`} />
                        </div>
                      </div>
                    ))}
                  </div>
                </DialogContent>
              </Dialog>

              <Dialog open={isSubmitDialogOpen} onOpenChange={setIsSubmitDialogOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-submit">
                    <Check className="w-4 h-4 mr-2" />
                    Submit Quiz
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Submit Quiz?</DialogTitle>
                  </DialogHeader>
                  <div className="py-4">
                    <p className="text-muted-foreground mb-4">
                      Are you sure you want to submit your quiz? You have answered {answeredQuestions} out of {QUIZ_QUESTIONS.length} questions.
                    </p>
                    {answeredQuestions < QUIZ_QUESTIONS.length && (
                      <p className="text-destructive text-sm">
                        Warning: You have {QUIZ_QUESTIONS.length - answeredQuestions} unanswered questions.
                      </p>
                    )}
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsSubmitDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button 
                      onClick={handleSubmit} 
                      disabled={submitMutation.isPending}
                      data-testid="button-confirm-submit"
                    >
                      {submitMutation.isPending ? "Submitting..." : "Submit"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* Question Overview Grid */}
          <div className="mt-6 pt-6 border-t border-border">
            <h3 className="text-sm font-medium text-muted-foreground mb-3">Question Overview</h3>
            <div className="grid grid-cols-10 gap-2">
              {QUIZ_QUESTIONS.map((question, index) => (
                <button
                  key={question.id}
                  onClick={() => goToQuestion(index)}
                  className={`w-8 h-8 border rounded text-xs flex items-center justify-center transition-colors ${
                    answers[question.id]
                      ? 'border-primary bg-primary/10 text-primary font-medium'
                      : 'border-border text-muted-foreground hover:border-primary'
                  } ${
                    currentQuestion === index ? 'ring-2 ring-primary ring-offset-2' : ''
                  }`}
                  data-testid={`question-nav-${index + 1}`}
                >
                  {index + 1}
                </button>
              ))}
            </div>
            <div className="flex gap-4 mt-3 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border border-border rounded"></div>
                <span className="text-muted-foreground">Unanswered</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border border-primary bg-primary/10 rounded"></div>
                <span className="text-muted-foreground">Answered</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
