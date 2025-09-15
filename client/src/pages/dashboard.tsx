import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Bot, Moon, Sun, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTheme } from "next-themes";
import { TaskSidebar } from "@/components/TaskSidebar";
import { TaskDetailView } from "@/components/TaskDetailView";
import { PMChatInterface } from "@/components/PMChatInterface";
import type { Task, AgentStatus } from "@shared/schema";

export default function Dashboard() {
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const { theme, setTheme } = useTheme();

  const { data: agents = [] } = useQuery<AgentStatus[]>({
    queryKey: ["/api/agents"],
  });

  const activeAgentsCount = agents.filter(agent => agent.status === "active").length;

  const handleTaskSelect = (task: Task) => {
    setSelectedTask(task);
  };

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <Bot className="h-4 w-4 text-primary-foreground" />
                </div>
                <div>
                  <h1 className="text-xl font-semibold text-foreground" data-testid="app-title">
                    DockDirect
                  </h1>
                  <p className="text-xs text-muted-foreground">AI Agent PM Dashboard</p>
                </div>
              </div>
              <div className="flex items-center space-x-2 ml-8">
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-xs text-muted-foreground" data-testid="agents-status">
                    {activeAgentsCount} agents active
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                size="sm"
                onClick={toggleTheme}
                data-testid="theme-toggle"
              >
                {theme === "dark" ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </Button>
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
                  <User className="h-4 w-4 text-muted-foreground" />
                </div>
                <span className="text-sm font-medium" data-testid="user-name">
                  Alex Chen
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Dashboard Grid */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="grid grid-cols-12 gap-6 h-[calc(100vh-140px)]">
          <TaskSidebar 
            selectedTask={selectedTask} 
            onTaskSelect={handleTaskSelect} 
          />
          <TaskDetailView selectedTask={selectedTask} />
          <PMChatInterface />
        </div>
      </div>
    </div>
  );
}
