import { z } from "zod";

// Agent types for the multi-agent system
export const agentTypes = ["Gemini", "Codex", "Claude"] as const;
export type AgentType = typeof agentTypes[number];

// Task statuses following your auto-merge workflow
export const taskStatuses = [
  "pending_review",
  "auto_merged", 
  "approved",
  "changes_requested",
  "in_progress"
] as const;
export type TaskStatus = typeof taskStatuses[number];

// Task priorities for urgency and scheduling
export const taskPriorities = ["urgent", "high", "medium", "low"] as const;
export type TaskPriority = typeof taskPriorities[number];

// Severity levels for change requests
export const severityLevels = ["critical", "major", "minor", "cosmetic"] as const;
export type SeverityLevel = typeof severityLevels[number];

// Event types for notifications
export const eventTypes = [
  "task_created",
  "task_updated", 
  "task_completed",
  "message_received",
  "changes_requested",
  "approval_needed",
  "deadline_approaching"
] as const;
export type EventType = typeof eventTypes[number];

// Core task schema for project management
export const taskSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  agents: z.array(z.enum(agentTypes)),
  branch: z.string(),
  pr: z.string().optional(),
  execQuality: z.number().min(0).max(100),
  status: z.enum(taskStatuses),
  priority: z.enum(taskPriorities).default("medium"),
  severity: z.enum(severityLevels).optional(),
  dueDate: z.date().optional(),
  clearedAt: z.date().optional(),
  watchers: z.array(z.string()).default([]),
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

// Chat messages for PM interface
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

// Quality metrics breakdown (your execution quality system)
export const qualityMetricsSchema = z.object({
  tests: z.number().min(0).max(100),
  visual: z.number().min(0).max(100),
  performance: z.number().min(0).max(100),
  security: z.number().min(0).max(100),
  ux: z.number().min(0).max(100),
});

// Token usage tracking for agents
export const tokenUsageSchema = z.object({
  inputTokens: z.number().default(0),
  outputTokens: z.number().default(0),
  totalTokens: z.number().default(0),
  costUsd: z.number().default(0),
});

// Agent activity tracking
export const agentActivitySchema = z.object({
  timestamp: z.date(),
  action: z.string(),
  taskId: z.string().optional(),
  detail: z.string(),
  tokens: z.number().optional(),
});

// Agent status for coordination display
export const agentStatusSchema = z.object({
  type: z.enum(agentTypes),
  status: z.enum(["active", "idle", "busy"]),
  currentTask: z.string().optional(),
  lastActivity: z.date(),
  tokenUsage: tokenUsageSchema.optional(),
  latencyMs: z.number().optional(),
  toolCalls: z.number().default(0),
  activity: z.array(agentActivitySchema).default([]),
});

// Auto-merge configuration (your threshold system)
export const autoMergeConfigSchema = z.object({
  autoMergeThreshold: z.number().min(0).max(100).default(85),
  humanReviewThreshold: z.number().min(0).max(100).default(70),
  maxAutoRetries: z.number().min(1).max(5).default(2),
});

// Event schema for notifications and activity tracking
export const eventSchema = z.object({
  id: z.string(),
  type: z.enum(eventTypes),
  taskId: z.string().optional(),
  messageId: z.string().optional(),
  title: z.string(),
  description: z.string(),
  read: z.boolean().default(false),
  userId: z.string().optional(),
  createdAt: z.date(),
});

export const insertEventSchema = eventSchema.omit({
  createdAt: true,
});

// Export types
export type Task = z.infer<typeof taskSchema>;
export type InsertTask = z.infer<typeof insertTaskSchema>;
export type ChatMessage = z.infer<typeof chatMessageSchema>;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type QualityMetrics = z.infer<typeof qualityMetricsSchema>;
export type TokenUsage = z.infer<typeof tokenUsageSchema>;
export type AgentActivity = z.infer<typeof agentActivitySchema>;
export type AgentStatus = z.infer<typeof agentStatusSchema>;
export type AutoMergeConfig = z.infer<typeof autoMergeConfigSchema>;
export type Event = z.infer<typeof eventSchema>;
export type InsertEvent = z.infer<typeof insertEventSchema>;