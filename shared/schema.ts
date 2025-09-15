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