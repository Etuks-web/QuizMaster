import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Download, Eye, ArrowLeft, Check, X, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { QUIZ_QUESTIONS } from "@/lib/questions";
import type { QuizSubmission } from "@shared/schema";

export default function Results() {
  const [, setLocation] = useLocation();
  const [selectedSubmission, setSelectedSubmission] = useState<QuizSubmission | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [scoreFilter, setScoreFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");

  const { data: submissions = [], isLoading } = useQuery<QuizSubmission[]>({
    queryKey: ["/api/quiz/submissions"],
  });

  const filteredSubmissions = submissions.filter(submission => {
    const matchesSearch = submission.studentName.toLowerCase().includes(searchTerm.toLowerCase());
    
    const scorePercent = (submission.score / submission.totalQuestions) * 100;
    const matchesScore = scoreFilter === "all" || 
      (scoreFilter === "90-100" && scorePercent >= 90) ||
      (scoreFilter === "80-89" && scorePercent >= 80 && scorePercent < 90) ||
      (scoreFilter === "70-79" && scorePercent >= 70 && scorePercent < 80) ||
      (scoreFilter === "below-70" && scorePercent < 70);

    // For date filtering, we'll use a simple implementation
    const submissionDate = new Date(submission.submittedAt);
    const now = new Date();
    const daysDiff = Math.floor((now.getTime() - submissionDate.getTime()) / (1000 * 60 * 60 * 24));
    
    const matchesDate = dateFilter === "all" ||
      (dateFilter === "today" && daysDiff === 0) ||
      (dateFilter === "week" && daysDiff <= 7) ||
      (dateFilter === "month" && daysDiff <= 30);

    return matchesSearch && matchesScore && matchesDate;
  });

  const stats = {
    totalSubmissions: submissions.length,
    averageScore: submissions.length > 0 
      ? (submissions.reduce((sum, s) => sum + s.score, 0) / submissions.length / 20 * 100).toFixed(1)
      : "0",
    completionRate: submissions.length > 0 
      ? (submissions.filter(s => Object.keys(JSON.parse(JSON.stringify(s.answers))).length === 20).length / submissions.length * 100).toFixed(0)
      : "0",
    averageTime: submissions.length > 0
      ? Math.floor(submissions.reduce((sum, s) => sum + s.timeTaken, 0) / submissions.length / 60).toFixed(1)
      : "0"
  };

  const getScoreBadgeVariant = (score: number, total: number) => {
    const percentage = (score / total) * 100;
    if (percentage >= 90) return "default"; // Success color
    if (percentage >= 70) return "secondary";
    return "destructive";
  };

  const getGrade = (score: number, total: number) => {
    const percentage = (score / total) * 100;
    if (percentage >= 95) return "A+";
    if (percentage >= 90) return "A";
    if (percentage >= 85) return "A-";
    if (percentage >= 80) return "B+";
    if (percentage >= 75) return "B";
    if (percentage >= 70) return "B-";
    if (percentage >= 65) return "C+";
    if (percentage >= 60) return "C";
    if (percentage >= 55) return "C-";
    if (percentage >= 50) return "D";
    return "F";
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffHours < 1) return "Less than an hour ago";
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays === 1) return "1 day ago";
    return `${diffDays} days ago`;
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  if (selectedSubmission) {
    const submissionAnswers = JSON.parse(JSON.stringify(selectedSubmission.answers)) as Record<string, string>;
    
    return (
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-semibold text-foreground">
                  Detailed Results: {selectedSubmission.studentName}
                </h2>
                <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                  <span>Score: <strong className="text-foreground">
                    {selectedSubmission.score}/{selectedSubmission.totalQuestions} ({Math.round((selectedSubmission.score / selectedSubmission.totalQuestions) * 100)}%)
                  </strong></span>
                  <span>Time: <strong className="text-foreground">{formatTime(selectedSubmission.timeTaken)}</strong></span>
                  <span>Submitted: <strong className="text-foreground">
                    {formatTimeAgo(new Date(selectedSubmission.submittedAt))}
                  </strong></span>
                </div>
              </div>
              <Button 
                variant="secondary" 
                onClick={() => setSelectedSubmission(null)}
                data-testid="button-close-details"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to List
              </Button>
            </div>

            {/* Answer Breakdown */}
            <div className="space-y-4">
              {QUIZ_QUESTIONS.map((question, index) => {
                const studentAnswer = submissionAnswers[question.id.toString()];
                const isCorrect = studentAnswer === question.correctAnswer;
                
                return (
                  <div 
                    key={question.id} 
                    className="border border-border rounded-lg p-4"
                    data-testid={`question-result-${question.id}`}
                  >
                    <div className="flex items-start gap-3 mb-3">
                      <span className={`rounded-full w-6 h-6 flex items-center justify-center text-sm font-semibold flex-shrink-0 ${
                        isCorrect 
                          ? 'bg-success text-success-foreground' 
                          : 'bg-destructive text-destructive-foreground'
                      }`}>
                        {isCorrect ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                      </span>
                      <div className="flex-1">
                        <h3 className="font-medium text-foreground mb-2">
                          {index + 1}. {question.question}
                        </h3>
                        <div className="space-y-2">
                          {studentAnswer ? (
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-muted-foreground">Student Answer:</span>
                              <Badge 
                                variant={isCorrect ? "default" : "destructive"}
                                className={isCorrect ? "bg-success/10 text-success border-success/20" : ""}
                              >
                                {studentAnswer}. {question.options[studentAnswer as keyof typeof question.options]}
                              </Badge>
                              {isCorrect ? (
                                <Check className="w-4 h-4 text-success" />
                              ) : (
                                <X className="w-4 h-4 text-destructive" />
                              )}
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-muted-foreground">Student Answer:</span>
                              <Badge variant="outline">No answer</Badge>
                            </div>
                          )}
                          
                          {!isCorrect && (
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-muted-foreground">Correct Answer:</span>
                              <Badge className="bg-success/10 text-success border-success/20">
                                {question.correctAnswer}. {question.options[question.correctAnswer]}
                              </Badge>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Performance Summary */}
            <div className="mt-8 pt-6 border-t border-border">
              <h3 className="text-lg font-semibold text-foreground mb-4">Performance Summary</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-success/5 border border-success/20 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Check className="w-5 h-5 text-success" />
                    <span className="font-medium text-foreground">Correct Answers</span>
                  </div>
                  <div className="text-2xl font-bold text-success">{selectedSubmission.score}</div>
                </div>
                <div className="bg-destructive/5 border border-destructive/20 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <X className="w-5 h-5 text-destructive" />
                    <span className="font-medium text-foreground">Incorrect Answers</span>
                  </div>
                  <div className="text-2xl font-bold text-destructive">
                    {selectedSubmission.totalQuestions - selectedSubmission.score}
                  </div>
                </div>
                <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Star className="w-5 h-5 text-primary" />
                    <span className="font-medium text-foreground">Final Grade</span>
                  </div>
                  <div className="text-2xl font-bold text-primary">
                    {getGrade(selectedSubmission.score, selectedSubmission.totalQuestions)}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Header */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">Examiner Dashboard</h1>
              <p className="text-muted-foreground">Review submitted quiz results and performance analytics</p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <Button variant="secondary" data-testid="button-export">
                <Download className="w-4 h-4 mr-2" />
                Export Results
              </Button>
              <Button onClick={() => setLocation("/")} data-testid="button-view-quiz">
                <Eye className="w-4 h-4 mr-2" />
                Take Quiz
              </Button>
            </div>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
            <div className="bg-accent/50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-foreground" data-testid="stat-total-submissions">
                {stats.totalSubmissions}
              </div>
              <div className="text-sm text-muted-foreground">Total Submissions</div>
            </div>
            <div className="bg-accent/50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-foreground" data-testid="stat-average-score">
                {stats.averageScore}%
              </div>
              <div className="text-sm text-muted-foreground">Average Score</div>
            </div>
            <div className="bg-accent/50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-foreground" data-testid="stat-completion-rate">
                {stats.completionRate}%
              </div>
              <div className="text-sm text-muted-foreground">Completion Rate</div>
            </div>
            <div className="bg-accent/50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-foreground" data-testid="stat-average-time">
                {stats.averageTime} min
              </div>
              <div className="text-sm text-muted-foreground">Average Time</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Submissions List */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Submissions</CardTitle>
          
          {/* Filter Controls */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Select value={scoreFilter} onValueChange={setScoreFilter}>
              <SelectTrigger className="w-full sm:w-48" data-testid="filter-score">
                <SelectValue placeholder="Filter by score" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Scores</SelectItem>
                <SelectItem value="90-100">90-100%</SelectItem>
                <SelectItem value="80-89">80-89%</SelectItem>
                <SelectItem value="70-79">70-79%</SelectItem>
                <SelectItem value="below-70">Below 70%</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={dateFilter} onValueChange={setDateFilter}>
              <SelectTrigger className="w-full sm:w-48" data-testid="filter-date">
                <SelectValue placeholder="Filter by date" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Dates</SelectItem>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
              </SelectContent>
            </Select>
            
            <Input
              type="search"
              placeholder="Search by student name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1"
              data-testid="input-search"
            />
          </div>
        </CardHeader>
        
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">Loading submissions...</div>
          ) : filteredSubmissions.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground" data-testid="no-submissions">
              {submissions.length === 0 ? "No quiz submissions yet." : "No submissions match your filters."}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/30">
                  <tr>
                    <th className="text-left py-3 px-6 font-medium text-muted-foreground">Student</th>
                    <th className="text-left py-3 px-6 font-medium text-muted-foreground">Score</th>
                    <th className="text-left py-3 px-6 font-medium text-muted-foreground">Time Taken</th>
                    <th className="text-left py-3 px-6 font-medium text-muted-foreground">Submitted</th>
                    <th className="text-left py-3 px-6 font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSubmissions.map((submission) => (
                    <tr 
                      key={submission.id} 
                      className="border-b border-border hover:bg-accent/30 transition-colors"
                      data-testid={`submission-row-${submission.id}`}
                    >
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                            <span className="text-sm font-medium text-primary">
                              {submission.studentName.split(' ').map(n => n[0]).join('').toUpperCase()}
                            </span>
                          </div>
                          <span className="font-medium text-foreground">{submission.studentName}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-semibold text-foreground">
                            {submission.score}/{submission.totalQuestions}
                          </span>
                          <Badge variant={getScoreBadgeVariant(submission.score, submission.totalQuestions)}>
                            {Math.round((submission.score / submission.totalQuestions) * 100)}%
                          </Badge>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-muted-foreground">
                        {formatTime(submission.timeTaken)}
                      </td>
                      <td className="py-4 px-6 text-muted-foreground">
                        {formatTimeAgo(new Date(submission.submittedAt))}
                      </td>
                      <td className="py-4 px-6">
                        <Button 
                          size="sm" 
                          onClick={() => setSelectedSubmission(submission)}
                          data-testid={`button-view-details-${submission.id}`}
                        >
                          View Details
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
