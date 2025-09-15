import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertChatMessageSchema, insertTaskSchema } from "@shared/schema";
import { randomUUID } from "crypto";

export async function registerRoutes(app: Express): Promise<Server> {
  // Task routes
  app.get("/api/tasks", async (req, res) => {
    try {
      const tasks = await storage.getTasks();
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch tasks" });
    }
  });

  app.get("/api/tasks/:id", async (req, res) => {
    try {
      const task = await storage.getTask(req.params.id);
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }
      res.json(task);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch task" });
    }
  });

  app.post("/api/tasks", async (req, res) => {
    try {
      const validatedData = insertTaskSchema.parse({
        ...req.body,
        id: randomUUID(),
      });
      const task = await storage.createTask(validatedData);
      res.status(201).json(task);
    } catch (error) {
      res.status(400).json({ message: "Invalid task data" });
    }
  });

  app.patch("/api/tasks/:id/status", async (req, res) => {
    try {
      const { status } = req.body;
      const task = await storage.updateTaskStatus(req.params.id, status);
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }
      res.json(task);
    } catch (error) {
      res.status(500).json({ message: "Failed to update task status" });
    }
  });

  // Chat routes
  app.get("/api/chat/messages", async (req, res) => {
    try {
      const messages = await storage.getChatMessages();
      res.json(messages);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.post("/api/chat/messages", async (req, res) => {
    try {
      const validatedData = insertChatMessageSchema.parse({
        ...req.body,
        id: randomUUID(),
      });
      const message = await storage.createChatMessage(validatedData);
      
      // Simulate PM response after user message
      if (validatedData.from === "user") {
        setTimeout(async () => {
          const pmResponse = await storage.createChatMessage({
            id: randomUUID(),
            from: "pm",
            text: generatePMResponse(validatedData.text),
            taskId: validatedData.taskId,
          });
        }, 1500);
      }
      
      res.status(201).json(message);
    } catch (error) {
      res.status(400).json({ message: "Invalid message data" });
    }
  });

  // Agent status routes
  app.get("/api/agents", async (req, res) => {
    try {
      const agents = await storage.getAgentStatuses();
      res.json(agents);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch agent statuses" });
    }
  });

  // Quality metrics routes
  app.get("/api/tasks/:id/quality", async (req, res) => {
    try {
      const metrics = await storage.getQualityMetrics(req.params.id);
      if (!metrics) {
        return res.status(404).json({ message: "Quality metrics not found" });
      }
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch quality metrics" });
    }
  });

  // Approval workflow
  app.post("/api/tasks/:id/approve", async (req, res) => {
    try {
      const task = await storage.updateTaskStatus(req.params.id, "approved");
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }
      
      // Generate PM response
      await storage.createChatMessage({
        id: randomUUID(),
        from: "pm",
        text: `Great! I've merged the changes for "${task.title}". The update is now live.`,
        taskId: task.id,
      });
      
      res.json(task);
    } catch (error) {
      res.status(500).json({ message: "Failed to approve task" });
    }
  });

  app.post("/api/tasks/:id/request-changes", async (req, res) => {
    try {
      const { feedback } = req.body;
      const task = await storage.updateTaskStatus(req.params.id, "changes_requested");
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }
      
      // Generate PM response
      await storage.createChatMessage({
        id: randomUUID(),
        from: "pm",
        text: `Understood. I'll route your feedback to the agents and iterate on "${task.title}". ${feedback ? `Specific feedback: ${feedback}` : 'I\'ll analyze the current implementation and propose improvements.'}`,
        taskId: task.id,
      });
      
      res.json(task);
    } catch (error) {
      res.status(500).json({ message: "Failed to request changes" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

function generatePMResponse(userMessage: string): string {
  const responses = [
    "Got it — I'll route this to Gemini for context, Codex will draft the patch, Claude will review. I'll send a preview when ready.",
    "Perfect! Let me coordinate with the agents on this. I'll analyze the requirements and come back with a plan.",
    "I understand. I'll have Gemini break this down, Codex implement the changes, and Claude review for quality. Stand by.",
    "Absolutely. I'm routing this to the agent team now. You'll see progress updates in real-time.",
    "I'll handle this coordination. The agents are already analyzing your request and will provide options shortly.",
  ];
  
  return responses[Math.floor(Math.random() * responses.length)];
}
