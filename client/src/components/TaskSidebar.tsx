import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Task } from "@shared/schema";

interface TaskSidebarProps {
  selectedTask: Task | null;
  onTaskSelect: (task: Task) => void;
}

export function TaskSidebar({ selectedTask, onTaskSelect }: TaskSidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const { data: tasks = [], isLoading } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
  });

  const filteredTasks = tasks.filter(task =>
    task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    task.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending_review":
        return "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300";
      case "auto_merged":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300";
      case "approved":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300";
      case "changes_requested":
        return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300";
      case "in_progress":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300";
    }
  };

  const getAgentColor = (agent: string) => {
    switch (agent) {
      case "Gemini":
        return "bg-blue-500";
      case "Codex":
        return "bg-green-500";
      case "Claude":
        return "bg-purple-500";
      default:
        return "bg-gray-500";
    }
  };

  const getTimeAgo = (date: Date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - new Date(date).getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    const hours = Math.floor(diffInMinutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  if (isLoading) {
    return (
      <aside className="col-span-3 bg-card rounded-xl border border-border shadow-sm flex flex-col">
        <div className="p-4 border-b border-border">
          <div className="animate-pulse">
            <div className="h-6 bg-muted rounded mb-3"></div>
            <div className="h-10 bg-muted rounded"></div>
          </div>
        </div>
        <div className="flex-1 p-4 space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="h-20 bg-muted rounded-lg"></div>
            </div>
          ))}
        </div>
      </aside>
    );
  }

  return (
    <aside className="col-span-3 bg-card rounded-xl border border-border shadow-sm flex flex-col">
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold">Active Tasks</h3>
          <Badge variant="secondary" data-testid="task-count">
            {tasks.length}
          </Badge>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            type="text"
            placeholder="Search tasks..."
            className="pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            data-testid="search-tasks"
          />
        </div>
      </div>
      
      <div className="flex-1 p-4 space-y-3 overflow-y-auto">
        {filteredTasks.map((task) => (
          <Button
            key={task.id}
            variant="ghost"
            className={`w-full text-left p-4 h-auto flex-col items-start rounded-lg border transition-all duration-200 ${
              selectedTask?.id === task.id
                ? "border-2 border-primary bg-primary/5 hover:bg-primary/10"
                : "border-border bg-card hover:bg-accent"
            }`}
            onClick={() => onTaskSelect(task)}
            data-testid={`task-${task.id}`}
          >
            <div className="flex items-start justify-between w-full mb-2">
              <div className="flex-1">
                <h4 className="font-medium text-foreground text-sm mb-1">
                  {task.title}
                </h4>
                <p className="text-xs text-muted-foreground">{task.id}</p>
              </div>
              <div className="flex items-center space-x-1">
                {task.status === "pending_review" && (
                  <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></div>
                )}
                {task.status === "auto_merged" && (
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                )}
                {task.status === "in_progress" && (
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                )}
                {task.status === "changes_requested" && (
                  <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                )}
              </div>
            </div>
            
            <div className="flex items-center justify-between w-full mb-3">
              <Badge 
                variant="secondary" 
                className={`text-xs ${getStatusColor(task.status)}`}
                data-testid={`status-${task.id}`}
              >
                {task.status.replace("_", " ")}
              </Badge>
              <div className="text-xs font-medium text-foreground">
                {task.execQuality > 0 ? `${task.execQuality}%` : "--%"}
              </div>
            </div>
            
            <div className="w-full bg-muted rounded-full h-1.5 mb-3">
              <div 
                className="h-1.5 rounded-full transition-all duration-300"
                style={{
                  width: `${task.execQuality}%`,
                  background: task.execQuality >= 80 
                    ? "hsl(142 76% 36%)" 
                    : task.execQuality >= 60 
                    ? "hsl(39 84% 56%)" 
                    : "hsl(0 84% 60%)"
                }}
              ></div>
            </div>
            
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center space-x-1">
                {task.agents.map((agent) => (
                  <div
                    key={agent}
                    className={`w-5 h-5 ${getAgentColor(agent)} rounded text-white text-xs flex items-center justify-center font-medium`}
                    title={agent}
                    data-testid={`agent-${agent.toLowerCase()}-${task.id}`}
                  >
                    {agent === "Gemini" ? "G" : agent === "Codex" ? "C" : "Cl"}
                  </div>
                ))}
              </div>
              <div className="text-xs text-muted-foreground">
                {getTimeAgo(task.updatedAt)}
              </div>
            </div>
          </Button>
        ))}
      </div>
    </aside>
  );
}
