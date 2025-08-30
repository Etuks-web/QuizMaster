import { type QuizSubmission, type InsertQuizSubmission } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  createQuizSubmission(submission: InsertQuizSubmission): Promise<QuizSubmission>;
  getAllQuizSubmissions(): Promise<QuizSubmission[]>;
  getQuizSubmissionById(id: string): Promise<QuizSubmission | undefined>;
}

export class MemStorage implements IStorage {
  private submissions: Map<string, QuizSubmission>;

  constructor() {
    this.submissions = new Map();
  }

  async createQuizSubmission(insertSubmission: InsertQuizSubmission): Promise<QuizSubmission> {
    const id = randomUUID();
    const submission: QuizSubmission = {
      ...insertSubmission,
      id,
      submittedAt: new Date(),
    };
    this.submissions.set(id, submission);
    return submission;
  }

  async getAllQuizSubmissions(): Promise<QuizSubmission[]> {
    return Array.from(this.submissions.values()).sort(
      (a, b) => b.submittedAt.getTime() - a.submittedAt.getTime()
    );
  }

  async getQuizSubmissionById(id: string): Promise<QuizSubmission | undefined> {
    return this.submissions.get(id);
  }
}

export const storage = new MemStorage();
