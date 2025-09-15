import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertChatMessageSchema, insertTaskSchema, insertEventSchema, taskPriorities } from "@shared/schema";
import { randomUUID } from "crypto";

// Date coercion utility for handling form data
function coerceDates(obj: any): any {
  if (!obj || typeof obj !== 'object') return obj;
  
  const result = { ...obj };
  
  // Handle date fields that might come as strings
  if (result.dueDate && typeof result.dueDate === 'string') {
    result.dueDate = new Date(result.dueDate);
  }
  if (result.clearedAt && typeof result.clearedAt === 'string') {
    result.clearedAt = new Date(result.clearedAt);
  }
  
  return result;
}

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

  app.patch("/api/tasks/:id/priority", async (req, res) => {
    try {
      const { priority } = req.body;
      if (!taskPriorities.includes(priority as any)) {
        return res.status(400).json({ message: "Invalid priority. Must be one of: urgent, high, medium, low" });
      }
      
      const task = await storage.updateTaskPriority(req.params.id, priority);
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }
      
      // Create event for priority update
      await storage.createEvent({
        id: randomUUID(),
        type: "task_updated",
        taskId: task.id,
        title: `Task Priority Updated: ${task.title}`,
        description: `Task ${task.id} priority changed to ${priority}.`,
        read: false,
        userId: "user@dockdirect.com",
      });
      
      res.json(task);
    } catch (error) {
      res.status(500).json({ message: "Failed to update task priority" });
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
      const coercedData = coerceDates(req.body);
      const validatedData = insertTaskSchema.parse({
        ...coercedData,
        id: randomUUID(),
      });
      const task = await storage.createTask(validatedData);
      
      // Create event for task creation
      await storage.createEvent({
        id: randomUUID(),
        type: "task_created",
        taskId: task.id,
        title: `New Task Created: ${task.title}`,
        description: `Task ${task.id} has been created with priority ${task.priority || 'medium'}.`,
        read: false,
        userId: "user@dockdirect.com",
      });
      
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
      
      // Create event for status update
      await storage.createEvent({
        id: randomUUID(),
        type: "task_updated",
        taskId: task.id,
        title: `Task Status Updated: ${task.title}`,
        description: `Task ${task.id} status changed to ${status}.`,
        read: false,
        userId: "user@dockdirect.com",
      });
      
      res.json(task);
    } catch (error) {
      res.status(500).json({ message: "Failed to update task status" });
    }
  });

  // Task filtering and management routes
  app.get("/api/tasks/priority/:priority", async (req, res) => {
    try {
      const priority = req.params.priority;
      if (!taskPriorities.includes(priority as any)) {
        return res.status(400).json({ message: "Invalid priority" });
      }
      const tasks = await storage.getTasksByPriority(priority as any);
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch tasks by priority" });
    }
  });

  app.post("/api/tasks/:id/watchers", async (req, res) => {
    try {
      const { watcher } = req.body;
      if (!watcher) {
        return res.status(400).json({ message: "Watcher email required" });
      }
      const task = await storage.addTaskWatcher(req.params.id, watcher);
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }
      res.json(task);
    } catch (error) {
      res.status(500).json({ message: "Failed to add task watcher" });
    }
  });

  app.delete("/api/tasks/:id/watchers/:watcher", async (req, res) => {
    try {
      const task = await storage.removeTaskWatcher(req.params.id, req.params.watcher);
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }
      res.json(task);
    } catch (error) {
      res.status(500).json({ message: "Failed to remove task watcher" });
    }
  });

  // Chat routes
  app.get("/api/chat/messages", async (req, res) => {
    try {
      const { taskId, global } = req.query;
      let messages = await storage.getChatMessages();
      
      // Filter messages based on query parameters
      if (taskId && typeof taskId === 'string') {
        messages = messages.filter(msg => msg.taskId === taskId);
      } else if (global === 'true') {
        messages = messages.filter(msg => !msg.taskId);
      }
      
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

  // Event routes
  app.get("/api/events", async (req, res) => {
    try {
      const { userId, unreadOnly } = req.query;
      const events = await storage.getEvents(
        userId as string,
        unreadOnly === 'true'
      );
      res.json(events);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch events" });
    }
  });

  app.post("/api/events/:id/read", async (req, res) => {
    try {
      const event = await storage.markEventAsRead(req.params.id);
      if (!event) {
        return res.status(404).json({ message: "Event not found" });
      }
      res.json(event);
    } catch (error) {
      res.status(500).json({ message: "Failed to mark event as read" });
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
      
      // Create approval event
      await storage.createEvent({
        id: randomUUID(),
        type: "task_completed",
        taskId: task.id,
        title: `Task Approved: ${task.title}`,
        description: `Task ${task.id} has been approved and merged successfully.`,
        read: false,
        userId: "user@dockdirect.com",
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
      
      // Create changes requested event
      await storage.createEvent({
        id: randomUUID(),
        type: "changes_requested",
        taskId: task.id,
        title: `Changes Requested: ${task.title}`,
        description: `Changes have been requested for task ${task.id}. ${feedback ? `Feedback: ${feedback}` : 'Reviewing current implementation for improvements.'}`,
        read: false,
        userId: "user@dockdirect.com",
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
