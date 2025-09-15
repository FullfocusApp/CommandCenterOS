import { 
  type Task, 
  type InsertTask, 
  type ChatMessage, 
  type InsertChatMessage,
  type AgentStatus,
  type QualityMetrics,
  type TaskStatus,
  type AgentType,
  type AutoMergeConfig,
  type TokenUsage,
  type AgentActivity,
  type Event,
  type InsertEvent,
  type TaskPriority
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Tasks
  getTasks(): Promise<Task[]>;
  getTask(id: string): Promise<Task | undefined>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: string, updates: Partial<Task>): Promise<Task | undefined>;
  updateTaskStatus(id: string, status: TaskStatus): Promise<Task | undefined>;
  updateTaskPriority(id: string, priority: TaskPriority): Promise<Task | undefined>;
  getTasksByPriority(priority: TaskPriority): Promise<Task[]>;
  addTaskWatcher(taskId: string, watcher: string): Promise<Task | undefined>;
  removeTaskWatcher(taskId: string, watcher: string): Promise<Task | undefined>;
  
  // Chat Messages
  getChatMessages(): Promise<ChatMessage[]>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  
  // Agent Status
  getAgentStatuses(): Promise<AgentStatus[]>;
  updateAgentStatus(type: AgentType, status: Partial<AgentStatus>): Promise<AgentStatus | undefined>;
  
  // Quality Metrics
  getQualityMetrics(taskId: string): Promise<QualityMetrics | undefined>;
  updateQualityMetrics(taskId: string, metrics: QualityMetrics): Promise<QualityMetrics>;
  
  // Auto-merge Configuration
  getAutoMergeConfig(): Promise<AutoMergeConfig>;
  updateAutoMergeConfig(config: Partial<AutoMergeConfig>): Promise<AutoMergeConfig>;
  
  // Events
  getEvents(userId?: string, unreadOnly?: boolean): Promise<Event[]>;
  createEvent(event: InsertEvent): Promise<Event>;
  markEventAsRead(id: string): Promise<Event | undefined>;
}

export class MemStorage implements IStorage {
  private tasks: Map<string, Task>;
  private chatMessages: Map<string, ChatMessage>;
  private agentStatuses: Map<AgentType, AgentStatus>;
  private qualityMetrics: Map<string, QualityMetrics>;
  private autoMergeConfig: AutoMergeConfig;
  private events: Map<string, Event>;

  constructor() {
    this.tasks = new Map();
    this.chatMessages = new Map();
    this.agentStatuses = new Map();
    this.qualityMetrics = new Map();
    this.events = new Map();
    this.autoMergeConfig = {
      autoMergeThreshold: 85,
      humanReviewThreshold: 70,
      maxAutoRetries: 2,
    };
    
    // Initialize with sample data for DockDirect AgentBoard
    this.initializeDockDirectData();
  }

  private initializeDockDirectData() {
    const now = new Date();
    
    // Sample tasks demonstrating the multi-agent workflow
    const tasks: Task[] = [
      {
        id: "DD-001",
        title: "ShipperCard UI Polish",
        description: "Enhance the shipper card component with improved accessibility and visual hierarchy.",
        agents: ["Gemini", "Codex", "Claude"],
        branch: "feature/shipper-card-polish",
        pr: "https://github.com/dockdirect/main/pull/123",
        execQuality: 87,
        status: "pending_review",
        priority: "high",
        dueDate: new Date(now.getTime() + 24 * 60 * 60 * 1000),
        watchers: ["dev@dockdirect.com", "design@dockdirect.com"],
        visuals: {
          before: "/api/placeholder/shipper-before.png",
          after: "/api/placeholder/shipper-after.png",
        },
        notes: "Gemini analyzed user flows, Codex implemented rounded corners and improved spacing, Claude reviewed for accessibility compliance. Ready for human review.",
        createdAt: new Date(now.getTime() - 15 * 60 * 1000),
        updatedAt: new Date(now.getTime() - 2 * 60 * 1000),
      },
      {
        id: "DD-002",
        title: "Navigation Spacing Fix",
        description: "Small CSS adjustments to navigation component spacing.",
        agents: ["Codex"],
        branch: "hotfix/nav-spacing",
        pr: "https://github.com/dockdirect/main/pull/124",
        execQuality: 92,
        status: "auto_merged",
        priority: "low",
        clearedAt: new Date(now.getTime() - 30 * 60 * 1000),
        watchers: ["dev@dockdirect.com"],
        visuals: {
          before: "/api/placeholder/nav-before.png",
          after: "/api/placeholder/nav-after.png",
        },
        notes: "Auto-merged: Simple CSS spacing fix. All tests passed, visual regression checks clear.",
        createdAt: new Date(now.getTime() - 45 * 60 * 1000),
        updatedAt: new Date(now.getTime() - 30 * 60 * 1000),
      },
      {
        id: "DD-003",
        title: "Payment Integration Security Review",
        description: "Security review and hardening of payment flow integration.",
        agents: ["Claude"],
        branch: "security/payment-hardening",
        execQuality: 78,
        status: "changes_requested",
        priority: "urgent",
        severity: "critical",
        dueDate: new Date(now.getTime() + 4 * 60 * 60 * 1000),
        watchers: ["security@dockdirect.com", "dev@dockdirect.com", "cto@dockdirect.com"],
        visuals: {},
        notes: "Claude identified potential security vulnerabilities in payment validation. Requires additional review before proceeding.",
        createdAt: new Date(now.getTime() - 2 * 60 * 60 * 1000),
        updatedAt: new Date(now.getTime() - 10 * 60 * 1000),
      },
      {
        id: "DD-004",
        title: "Dashboard Performance Optimization",
        description: "Optimize dashboard rendering and data loading performance.",
        agents: ["Gemini", "Codex", "Claude"],
        branch: "perf/dashboard-optimization",
        execQuality: 65,
        status: "in_progress",
        priority: "medium",
        dueDate: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000),
        watchers: ["dev@dockdirect.com", "product@dockdirect.com"],
        visuals: {},
        notes: "Gemini analyzing performance bottlenecks, Codex implementing lazy loading, Claude will review implementation quality.",
        createdAt: new Date(now.getTime() - 30 * 60 * 1000),
        updatedAt: new Date(now.getTime() - 1 * 60 * 1000),
      },
    ];

    tasks.forEach(task => this.tasks.set(task.id, task));

    // Initial chat messages showing PM coordination
    const messages: ChatMessage[] = [
      {
        id: randomUUID(),
        from: "pm",
        text: "Welcome to DockDirect AgentBoard! I'm your PM agent. I coordinate Gemini (context analysis), Codex (code generation), and Claude (code review) to handle your development tasks.",
        timestamp: new Date(now.getTime() - 30 * 60 * 1000),
      },
      {
        id: randomUUID(),
        from: "pm",
        text: "I've completed the ShipperCard UI polish (DD-001). ExecQuality: 87%. Gemini analyzed user flows, Codex implemented the changes, and Claude reviewed for accessibility. Ready for your approval!",
        timestamp: new Date(now.getTime() - 2 * 60 * 1000),
        taskId: "DD-001",
      },
      {
        id: randomUUID(),
        from: "pm",
        text: "Navigation spacing fix (DD-002) was auto-merged with 92% quality score. Small, safe change that passed all automated checks.",
        timestamp: new Date(now.getTime() - 30 * 60 * 1000),
        taskId: "DD-002",
      },
      {
        id: randomUUID(),
        from: "pm",
        text: "Payment security review (DD-003) needs attention. Claude flagged some security concerns. I'll need your guidance on how to proceed.",
        timestamp: new Date(now.getTime() - 10 * 60 * 1000),
        taskId: "DD-003",
      },
    ];

    messages.forEach(message => this.chatMessages.set(message.id, message));

    // Agent statuses showing coordination with token usage
    const agentStatuses: AgentStatus[] = [
      {
        type: "Gemini",
        status: "active",
        currentTask: "DD-004",
        lastActivity: new Date(now.getTime() - 1 * 60 * 1000),
        tokenUsage: {
          inputTokens: 12540,
          outputTokens: 3210,
          totalTokens: 15750,
          costUsd: 0.23,
        },
        latencyMs: 850,
        toolCalls: 8,
        activity: [
          {
            timestamp: new Date(now.getTime() - 2 * 60 * 1000),
            action: "Analyzed user requirements",
            taskId: "DD-004",
            detail: "Broke down performance optimization requirements into actionable steps",
            tokens: 1240,
          },
          {
            timestamp: new Date(now.getTime() - 15 * 60 * 1000),
            action: "Context analysis completed",
            taskId: "DD-001", 
            detail: "Reviewed existing codebase and identified improvement opportunities",
            tokens: 2100,
          },
        ],
      },
      {
        type: "Codex",
        status: "active", 
        currentTask: "DD-004",
        lastActivity: new Date(now.getTime() - 1 * 60 * 1000),
        tokenUsage: {
          inputTokens: 18230,
          outputTokens: 5420,
          totalTokens: 23650,
          costUsd: 0.47,
        },
        latencyMs: 1200,
        toolCalls: 12,
        activity: [
          {
            timestamp: new Date(now.getTime() - 3 * 60 * 1000),
            action: "Generated optimization code",
            taskId: "DD-004",
            detail: "Implemented lazy loading and memoization patterns",
            tokens: 3200,
          },
          {
            timestamp: new Date(now.getTime() - 20 * 60 * 1000),
            action: "UI component updates",
            taskId: "DD-001",
            detail: "Added rounded corners and improved spacing to ShipperCard",
            tokens: 1800,
          },
        ],
      },
      {
        type: "Claude",
        status: "idle",
        lastActivity: new Date(now.getTime() - 10 * 60 * 1000),
        tokenUsage: {
          inputTokens: 8940,
          outputTokens: 2130,
          totalTokens: 11070,
          costUsd: 0.18,
        },
        latencyMs: 650,
        toolCalls: 5,
        activity: [
          {
            timestamp: new Date(now.getTime() - 10 * 60 * 1000),
            action: "Security review completed",
            taskId: "DD-003",
            detail: "Identified potential vulnerabilities in payment validation logic",
            tokens: 2130,
          },
          {
            timestamp: new Date(now.getTime() - 25 * 60 * 1000),
            action: "Code review",
            taskId: "DD-001",
            detail: "Reviewed accessibility compliance and provided improvement suggestions",
            tokens: 1650,
          },
        ],
      },
    ];

    agentStatuses.forEach(status => this.agentStatuses.set(status.type, status));

    // Quality metrics for demonstration
    this.qualityMetrics.set("DD-001", {
      tests: 95,
      visual: 88,
      performance: 82,
      security: 90,
      ux: 85,
    });

    this.qualityMetrics.set("DD-002", {
      tests: 100,
      visual: 95,
      performance: 90,
      security: 85,
      ux: 92,
    });

    // Sample events for notification system
    const events: Event[] = [
      {
        id: randomUUID(),
        type: "approval_needed",
        taskId: "DD-001",
        title: "ShipperCard UI Polish Ready for Review",
        description: "Task DD-001 has been completed by the agent team and needs your approval.",
        read: false,
        userId: "user@dockdirect.com",
        createdAt: new Date(now.getTime() - 2 * 60 * 1000),
      },
      {
        id: randomUUID(),
        type: "task_completed",
        taskId: "DD-002",
        title: "Navigation Spacing Fix Auto-Merged",
        description: "Task DD-002 was automatically merged with 92% execution quality.",
        read: true,
        userId: "user@dockdirect.com",
        createdAt: new Date(now.getTime() - 30 * 60 * 1000),
      },
      {
        id: randomUUID(),
        type: "changes_requested",
        taskId: "DD-003",
        title: "Payment Security Review Needs Attention",
        description: "Critical security issues found in payment integration. Immediate action required.",
        read: false,
        userId: "user@dockdirect.com",
        createdAt: new Date(now.getTime() - 10 * 60 * 1000),
      },
      {
        id: randomUUID(),
        type: "deadline_approaching",
        taskId: "DD-003",
        title: "Urgent: Payment Security Deadline in 4 Hours",
        description: "Task DD-003 deadline is approaching. Priority: Urgent, Severity: Critical.",
        read: false,
        userId: "user@dockdirect.com",
        createdAt: new Date(now.getTime() - 5 * 60 * 1000),
      },
      {
        id: randomUUID(),
        type: "task_updated",
        taskId: "DD-004",
        title: "Dashboard Optimization In Progress",
        description: "Gemini is analyzing performance bottlenecks, Codex implementing optimizations.",
        read: true,
        userId: "user@dockdirect.com",
        createdAt: new Date(now.getTime() - 1 * 60 * 1000),
      },
    ];

    events.forEach(event => this.events.set(event.id, event));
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

  async updateTaskPriority(id: string, priority: TaskPriority): Promise<Task | undefined> {
    return this.updateTask(id, { priority });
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

  async getAutoMergeConfig(): Promise<AutoMergeConfig> {
    return this.autoMergeConfig;
  }

  async updateAutoMergeConfig(config: Partial<AutoMergeConfig>): Promise<AutoMergeConfig> {
    this.autoMergeConfig = { ...this.autoMergeConfig, ...config };
    return this.autoMergeConfig;
  }

  async getTasksByPriority(priority: TaskPriority): Promise<Task[]> {
    return Array.from(this.tasks.values())
      .filter(task => task.priority === priority)
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }

  async addTaskWatcher(taskId: string, watcher: string): Promise<Task | undefined> {
    const task = this.tasks.get(taskId);
    if (!task) return undefined;
    
    const watchers = task.watchers || [];
    if (!watchers.includes(watcher)) {
      return this.updateTask(taskId, { watchers: [...watchers, watcher] });
    }
    return task;
  }

  async removeTaskWatcher(taskId: string, watcher: string): Promise<Task | undefined> {
    const task = this.tasks.get(taskId);
    if (!task) return undefined;
    
    const watchers = task.watchers || [];
    const updatedWatchers = watchers.filter(w => w !== watcher);
    return this.updateTask(taskId, { watchers: updatedWatchers });
  }

  async getEvents(userId?: string, unreadOnly?: boolean): Promise<Event[]> {
    let events = Array.from(this.events.values());
    
    if (userId) {
      events = events.filter(event => event.userId === userId);
    }
    
    if (unreadOnly) {
      events = events.filter(event => !event.read);
    }
    
    return events.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async createEvent(insertEvent: InsertEvent): Promise<Event> {
    const event: Event = {
      ...insertEvent,
      createdAt: new Date(),
    };
    this.events.set(event.id, event);
    return event;
  }

  async markEventAsRead(id: string): Promise<Event | undefined> {
    const event = this.events.get(id);
    if (!event) return undefined;
    
    const updatedEvent = { ...event, read: true };
    this.events.set(id, updatedEvent);
    return updatedEvent;
  }
}

export const storage = new MemStorage();