import { z } from "zod";

export const agentTypes = ["Gemini", "Codex", "Claude"] as const;
export type AgentType = typeof agentTypes[number];

export const taskStatuses = [
  "pending_review",
  "auto_merged", 
  "approved",
  "changes_requested",
  "in_progress"
] as const;
export type TaskStatus = typeof taskStatuses[number];

export const taskSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  agents: z.array(z.enum(agentTypes)),
  branch: z.string(),
  pr: z.string().optional(),
  execQuality: z.number().min(0).max(100),
  status: z.enum(taskStatuses),
  visuals: z.object({
    before: z.string().optional(),
    after: z.string().optional(),
  }),
  notes: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const insertTaskSchema = taskSchema.omit({
  createdAt: true,
  updatedAt: true,
});

export const chatMessageSchema = z.object({
  id: z.string(),
  from: z.enum(["pm", "user"]),
  text: z.string(),
  timestamp: z.date(),
  taskId: z.string().optional(),
});

export const insertChatMessageSchema = chatMessageSchema.omit({
  timestamp: true,
});

export const qualityMetricsSchema = z.object({
  tests: z.number().min(0).max(100),
  visual: z.number().min(0).max(100),
  performance: z.number().min(0).max(100),
  security: z.number().min(0).max(100),
  ux: z.number().min(0).max(100),
});

export const agentStatusSchema = z.object({
  type: z.enum(agentTypes),
  status: z.enum(["active", "idle", "busy"]),
  currentTask: z.string().optional(),
  lastActivity: z.date(),
});

export type Task = z.infer<typeof taskSchema>;
export type InsertTask = z.infer<typeof insertTaskSchema>;
export type ChatMessage = z.infer<typeof chatMessageSchema>;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type QualityMetrics = z.infer<typeof qualityMetricsSchema>;
export type AgentStatus = z.infer<typeof agentStatusSchema>;
