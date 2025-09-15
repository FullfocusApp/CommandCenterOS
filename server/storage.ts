import { 
  type Task, 
  type InsertTask, 
  type ChatMessage, 
  type InsertChatMessage,
  type AgentStatus,
  type QualityMetrics,
  type TaskStatus,
  type AgentType
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Tasks
  getTasks(): Promise<Task[]>;
  getTask(id: string): Promise<Task | undefined>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: string, updates: Partial<Task>): Promise<Task | undefined>;
  updateTaskStatus(id: string, status: TaskStatus): Promise<Task | undefined>;
  
  // Chat Messages
  getChatMessages(): Promise<ChatMessage[]>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  
  // Agent Status
  getAgentStatuses(): Promise<AgentStatus[]>;
  updateAgentStatus(type: AgentType, status: Partial<AgentStatus>): Promise<AgentStatus | undefined>;
  
  // Quality Metrics
  getQualityMetrics(taskId: string): Promise<QualityMetrics | undefined>;
  updateQualityMetrics(taskId: string, metrics: QualityMetrics): Promise<QualityMetrics>;
}

export class MemStorage implements IStorage {
  private tasks: Map<string, Task>;
  private chatMessages: Map<string, ChatMessage>;
  private agentStatuses: Map<AgentType, AgentStatus>;
  private qualityMetrics: Map<string, QualityMetrics>;

  constructor() {
    this.tasks = new Map();
    this.chatMessages = new Map();
    this.agentStatuses = new Map();
    this.qualityMetrics = new Map();
    
    // Initialize with sample data
    this.initializeSampleData();
  }

  private initializeSampleData() {
    const now = new Date();
    
    // Sample tasks
    const tasks: Task[] = [
      {
        id: "T-001",
        title: "ShipperCard UI Polish",
        description: "Rounded corners, improved spacing, accessibility fixes suggested by Claude.",
        agents: ["Gemini", "Codex", "Claude"],
        branch: "agent/codex/T-001/shippercard",
        pr: "https://github.com/you/dockdirect/pull/123",
        execQuality: 82,
        status: "pending_review",
        visuals: {
          before: "/images/shipper_before.png",
          after: "/images/shipper_after.png",
        },
        notes: "Rounded corners, improved spacing, accessibility fixes suggested by Claude. Enhanced visual hierarchy and better contrast ratios for improved user experience.",
        createdAt: new Date(now.getTime() - 2 * 60 * 1000),
        updatedAt: new Date(now.getTime() - 2 * 60 * 1000),
      },
      {
        id: "T-002",
        title: "Sidebar Spacing & Hierarchy",
        description: "Auto-merged: small CSS/Tailwind token updates.",
        agents: ["Gemini", "Codex"],
        branch: "agent/codex/T-002/sidebar-polish",
        pr: "https://github.com/you/dockdirect/pull/124",
        execQuality: 90,
        status: "auto_merged",
        visuals: {
          before: "/images/sidebar_before.png",
          after: "/images/sidebar_after.png",
        },
        notes: "Auto-merged: small CSS/Tailwind token updates.",
        createdAt: new Date(now.getTime() - 5 * 60 * 1000),
        updatedAt: new Date(now.getTime() - 5 * 60 * 1000),
      },
      {
        id: "T-003",
        title: "Payment Flow Optimization",
        description: "Optimizing the payment flow for better user experience.",
        agents: ["Gemini", "Codex", "Claude"],
        branch: "agent/codex/T-003/payment-flow",
        execQuality: 0,
        status: "in_progress",
        visuals: {},
        notes: "Analyzing user flow patterns and drafting optimization patches.",
        createdAt: new Date(now.getTime() - 8 * 60 * 1000),
        updatedAt: new Date(now.getTime() - 1 * 60 * 1000),
      },
      {
        id: "T-004",
        title: "Database Migration Script",
        description: "Database migration requires review for security implications.",
        agents: ["Claude"],
        branch: "agent/claude/T-004/db-migration",
        execQuality: 65,
        status: "changes_requested",
        visuals: {},
        notes: "Security review required before proceeding with database changes.",
        createdAt: new Date(now.getTime() - 15 * 60 * 1000),
        updatedAt: new Date(now.getTime() - 15 * 60 * 1000),
      },
    ];

    tasks.forEach(task => this.tasks.set(task.id, task));

    // Sample chat messages
    const messages: ChatMessage[] = [
      {
        id: randomUUID(),
        from: "pm",
        text: "I applied a ShipperCard polish. ExecQuality 82%. The main improvements include rounded corners, better spacing, and enhanced accessibility. Want me to ship this?",
        timestamp: new Date(now.getTime() - 2 * 60 * 1000),
        taskId: "T-001",
      },
      {
        id: randomUUID(),
        from: "user",
        text: "Let me review the visuals first",
        timestamp: new Date(now.getTime() - 1 * 60 * 1000),
      },
      {
        id: randomUUID(),
        from: "pm",
        text: "Perfect! I've prepared the before/after comparison in the task details. The changes show improved visual hierarchy and better contrast ratios. Review when you're ready.",
        timestamp: new Date(now.getTime() - 30 * 1000),
      },
      {
        id: randomUUID(),
        from: "pm",
        text: "Also started work on the Payment Flow Optimization: Gemini is analyzing user flow patterns, Codex is drafting optimization patches, and Claude is reviewing security implications.",
        timestamp: new Date(now.getTime() - 10 * 1000),
      },
    ];

    messages.forEach(message => this.chatMessages.set(message.id, message));

    // Agent statuses
    const agentStatuses: AgentStatus[] = [
      {
        type: "Gemini",
        status: "active",
        currentTask: "T-003",
        lastActivity: new Date(now.getTime() - 1 * 60 * 1000),
      },
      {
        type: "Codex",
        status: "active",
        currentTask: "T-003",
        lastActivity: new Date(now.getTime() - 1 * 60 * 1000),
      },
      {
        type: "Claude",
        status: "active",
        currentTask: "T-003",
        lastActivity: new Date(now.getTime() - 1 * 60 * 1000),
      },
    ];

    agentStatuses.forEach(status => this.agentStatuses.set(status.type, status));

    // Quality metrics
    this.qualityMetrics.set("T-001", {
      tests: 95,
      visual: 88,
      performance: 75,
      security: 90,
      ux: 72,
    });
  }

  async getTasks(): Promise<Task[]> {
    return Array.from(this.tasks.values()).sort((a, b) => 
      b.updatedAt.getTime() - a.updatedAt.getTime()
    );
  }

  async getTask(id: string): Promise<Task | undefined> {
    return this.tasks.get(id);
  }

  async createTask(insertTask: InsertTask): Promise<Task> {
    const now = new Date();
    const task: Task = {
      ...insertTask,
      createdAt: now,
      updatedAt: now,
    };
    this.tasks.set(task.id, task);
    return task;
  }

  async updateTask(id: string, updates: Partial<Task>): Promise<Task | undefined> {
    const task = this.tasks.get(id);
    if (!task) return undefined;
    
    const updatedTask = {
      ...task,
      ...updates,
      updatedAt: new Date(),
    };
    this.tasks.set(id, updatedTask);
    return updatedTask;
  }

  async updateTaskStatus(id: string, status: TaskStatus): Promise<Task | undefined> {
    return this.updateTask(id, { status });
  }

  async getChatMessages(): Promise<ChatMessage[]> {
    return Array.from(this.chatMessages.values()).sort((a, b) => 
      a.timestamp.getTime() - b.timestamp.getTime()
    );
  }

  async createChatMessage(insertMessage: InsertChatMessage): Promise<ChatMessage> {
    const message: ChatMessage = {
      ...insertMessage,
      timestamp: new Date(),
    };
    this.chatMessages.set(message.id, message);
    return message;
  }

  async getAgentStatuses(): Promise<AgentStatus[]> {
    return Array.from(this.agentStatuses.values());
  }

  async updateAgentStatus(type: AgentType, updates: Partial<AgentStatus>): Promise<AgentStatus | undefined> {
    const status = this.agentStatuses.get(type);
    if (!status) return undefined;
    
    const updatedStatus = {
      ...status,
      ...updates,
      lastActivity: new Date(),
    };
    this.agentStatuses.set(type, updatedStatus);
    return updatedStatus;
  }

  async getQualityMetrics(taskId: string): Promise<QualityMetrics | undefined> {
    return this.qualityMetrics.get(taskId);
  }

  async updateQualityMetrics(taskId: string, metrics: QualityMetrics): Promise<QualityMetrics> {
    this.qualityMetrics.set(taskId, metrics);
    return metrics;
  }
}

export const storage = new MemStorage();
