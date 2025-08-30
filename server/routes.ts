import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertQuizSubmissionSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Submit quiz
  app.post("/api/quiz/submit", async (req, res) => {
    try {
      const validatedData = insertQuizSubmissionSchema.parse(req.body);
      const submission = await storage.createQuizSubmission(validatedData);
      res.json(submission);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid submission data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to submit quiz" });
      }
    }
  });

  // Get all submissions for examiner
  app.get("/api/quiz/submissions", async (req, res) => {
    try {
      const submissions = await storage.getAllQuizSubmissions();
      res.json(submissions);
    } catch (error) {
      res.status(500).json({ message: "Failed to retrieve submissions" });
    }
  });

  // Get specific submission by ID
  app.get("/api/quiz/submissions/:id", async (req, res) => {
    try {
      const submission = await storage.getQuizSubmissionById(req.params.id);
      if (!submission) {
        res.status(404).json({ message: "Submission not found" });
        return;
      }
      res.json(submission);
    } catch (error) {
      res.status(500).json({ message: "Failed to retrieve submission" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
