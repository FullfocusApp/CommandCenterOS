import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { 
  Plus, 
  AlertTriangle, 
  Clock, 
  CheckCircle, 
  Circle,
  Calendar,
  Zap,
  Search,
  Command,
  Filter,
  Activity,
  ArrowRight,
  Bot
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import type { Task, Event, TaskPriority } from "@shared/schema";

interface TodayViewProps {
  onTaskSelect: (task: Task) => void;
}

export function TodayView({ onTaskSelect }: TodayViewProps) {
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update time every minute for the header
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Fetch all tasks
  const { data: tasks = [], isLoading: tasksLoading } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
  });

  // Fetch recent events with auto-refresh every 5 seconds
  const { data: events = [] } = useQuery<Event[]>({
    queryKey: ["/api/events"],
    refetchInterval: 5000, // Auto-refresh every 5 seconds
  });

  // Priority counts and colors
  const priorityCounts = {
    urgent: tasks.filter(task => task.priority === "urgent").length,
    high: tasks.filter(task => task.priority === "high").length,
    medium: tasks.filter(task => task.priority === "medium").length,
    low: tasks.filter(task => task.priority === "low").length,
  };

  const getPriorityColor = (priority: TaskPriority) => {
    switch (priority) {
      case "urgent":
        return "bg-red-500/10 text-red-600 border-red-200 dark:text-red-400 dark:border-red-800";
      case "high":
        return "bg-orange-500/10 text-orange-600 border-orange-200 dark:text-orange-400 dark:border-orange-800";
      case "medium":
        return "bg-blue-500/10 text-blue-600 border-blue-200 dark:text-blue-400 dark:border-blue-800";
      case "low":
        return "bg-gray-500/10 text-gray-600 border-gray-200 dark:text-gray-400 dark:border-gray-800";
      default:
        return "bg-gray-500/10 text-gray-600 border-gray-200 dark:text-gray-400 dark:border-gray-800";
    }
  };

  const getPriorityIcon = (priority: TaskPriority) => {
    switch (priority) {
      case "urgent":
        return <AlertTriangle className="h-4 w-4" />;
      case "high":
        return <Zap className="h-4 w-4" />;
      case "medium":
        return <Clock className="h-4 w-4" />;
      case "low":
        return <Circle className="h-4 w-4" />;
      default:
        return <Circle className="h-4 w-4" />;
    }
  };

  // Get top 8 most important tasks for "My Queue"
  const myQueueTasks = tasks
    .filter(task => task.status !== "approved" && task.status !== "auto_merged")
    .sort((a, b) => {
      // Sort by priority first (urgent > high > medium > low)
      const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
      const priorityDiff = (priorityOrder[b.priority || "medium"] || 2) - (priorityOrder[a.priority || "medium"] || 2);
      if (priorityDiff !== 0) return priorityDiff;
      
      // Then by status (in_progress first)
      if (a.status === "in_progress" && b.status !== "in_progress") return -1;
      if (b.status === "in_progress" && a.status !== "in_progress") return 1;
      
      // Then by execution quality (lower quality needs more attention)
      return a.execQuality - b.execQuality;
    })
    .slice(0, 8);

  // Get recent events for activity ticker
  const recentEvents = events
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 10);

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

  const formatDueDate = (date: Date | undefined) => {
    if (!date) return null;
    const today = new Date();
    const dueDate = new Date(date);
    const diffInDays = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffInDays === 0) return "Due today";
    if (diffInDays === 1) return "Due tomorrow";
    if (diffInDays < 0) return `Overdue by ${Math.abs(diffInDays)} days`;
    if (diffInDays <= 7) return `Due in ${diffInDays} days`;
    return dueDate.toLocaleDateString();
  };

  return (
    <div className="h-full overflow-auto bg-background">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground" data-testid="today-title">
              Good {currentTime.getHours() < 12 ? 'morning' : currentTime.getHours() < 17 ? 'afternoon' : 'evening'}, Alex
            </h1>
            <p className="text-muted-foreground mt-1">
              {currentTime.toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </div>
          
          {/* Quick Actions Bar */}
          <div className="flex items-center space-x-3">
            <div className="hidden md:flex items-center space-x-2 text-sm text-muted-foreground bg-muted/50 rounded-lg px-3 py-2">
              <Command className="h-4 w-4" />
              <span>Try: </span>
              <code className="bg-background/50 px-1 rounded">/new</code>
              <code className="bg-background/50 px-1 rounded">/priority</code>
              <code className="bg-background/50 px-1 rounded">/assign</code>
            </div>
            <Button data-testid="quick-create-task" className="flex items-center space-x-2">
              <Plus className="h-4 w-4" />
              <span>New Task</span>
            </Button>
          </div>
        </div>

        {/* Priority Overview Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-foreground">Priority Overview</h2>
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Quick filters</span>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {(["urgent", "high", "medium", "low"] as TaskPriority[]).map((priority) => (
              <Card 
                key={priority}
                className={`cursor-pointer transition-all duration-200 hover:shadow-md border-2 ${getPriorityColor(priority)}`}
                data-testid={`priority-card-${priority}`}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      {getPriorityIcon(priority)}
                      <span className="font-medium capitalize">{priority}</span>
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      {priorityCounts[priority]}
                    </Badge>
                  </div>
                  <div className="text-2xl font-bold">{priorityCounts[priority]}</div>
                  <p className="text-xs text-muted-foreground">
                    {priorityCounts[priority] === 1 ? 'task' : 'tasks'}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* My Queue Section */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-foreground">My Queue</h2>
              <Badge variant="outline" className="text-xs">
                {myQueueTasks.length} tasks
              </Badge>
            </div>
            
            {tasksLoading ? (
              <div className="space-y-3">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-20 bg-muted animate-pulse rounded-lg"></div>
                ))}
              </div>
            ) : myQueueTasks.length === 0 ? (
              <Card className="p-8 text-center">
                <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">All caught up!</h3>
                <p className="text-muted-foreground">No urgent tasks in your queue right now.</p>
              </Card>
            ) : (
              <div className="space-y-3">
                {myQueueTasks.map((task) => (
                  <Card
                    key={task.id}
                    className="cursor-pointer transition-all duration-200 hover:shadow-md hover:border-blue-200 dark:hover:border-blue-800"
                    onClick={() => onTaskSelect(task)}
                    data-testid={`queue-task-${task.id}`}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2 mb-2">
                            <Badge 
                              variant="outline" 
                              className={`text-xs ${getPriorityColor(task.priority || "medium")}`}
                            >
                              {task.priority || "medium"}
                            </Badge>
                            {task.status === "in_progress" && (
                              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                            )}
                          </div>
                          
                          <h3 className="font-medium text-foreground mb-1 truncate">
                            {task.title}
                          </h3>
                          
                          <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                            {task.description}
                          </p>
                          
                          <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <div className="flex items-center space-x-4">
                              <span>{task.id}</span>
                              {task.dueDate && (
                                <div className="flex items-center space-x-1">
                                  <Calendar className="h-3 w-3" />
                                  <span className={formatDueDate(task.dueDate)?.includes('Overdue') ? 'text-red-500' : ''}>
                                    {formatDueDate(task.dueDate)}
                                  </span>
                                </div>
                              )}
                            </div>
                            <div className="flex items-center space-x-1">
                              {task.agents.map((agent) => (
                                <div
                                  key={agent}
                                  className={`w-5 h-5 rounded text-white text-xs flex items-center justify-center font-medium ${
                                    agent === "Gemini" ? "bg-blue-500" :
                                    agent === "Codex" ? "bg-green-500" : "bg-purple-500"
                                  }`}
                                  title={agent}
                                >
                                  {agent === "Gemini" ? "G" : agent === "Codex" ? "C" : "Cl"}
                                </div>
                              ))}
                            </div>
                          </div>
                          
                          {/* Progress bar */}
                          <div className="mt-3">
                            <div className="flex items-center justify-between text-xs mb-1">
                              <span className="text-muted-foreground">Quality Score</span>
                              <span className="font-medium">{task.execQuality}%</span>
                            </div>
                            <div className="w-full bg-muted rounded-full h-1.5">
                              <div 
                                className="h-1.5 rounded-full transition-all duration-300"
                                style={{
                                  width: `${task.execQuality}%`,
                                  background: task.execQuality >= 80 
                                    ? "#22c55e" 
                                    : task.execQuality >= 60 
                                    ? "#f59e0b" 
                                    : "#ef4444"
                                }}
                              ></div>
                            </div>
                          </div>
                        </div>
                        
                        <ArrowRight className="h-4 w-4 text-muted-foreground ml-2 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Live Activity Ticker */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-foreground">Live Activity</h2>
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-xs text-muted-foreground">Live</span>
              </div>
            </div>
            
            <Card className="h-[600px] flex flex-col">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center space-x-2">
                  <Activity className="h-4 w-4" />
                  <span>Recent Events</span>
                </CardTitle>
                <CardDescription>
                  Real-time updates from your team
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-1 overflow-auto" data-testid="activity-ticker">
                <div className="space-y-3">
                  {recentEvents.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <Bot className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No recent activity</p>
                    </div>
                  ) : (
                    recentEvents.map((event) => (
                      <div 
                        key={event.id} 
                        className="flex items-start space-x-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                        data-testid={`activity-event-${event.id}`}
                      >
                        <div className={`w-2 h-2 rounded-full mt-2 ${
                          event.type === "task_completed" ? "bg-green-500" :
                          event.type === "task_created" ? "bg-blue-500" :
                          event.type === "changes_requested" ? "bg-red-500" :
                          event.type === "task_updated" ? "bg-orange-500" :
                          "bg-gray-500"
                        }`}></div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground">
                            {event.title}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {event.description}
                          </p>
                          <div className="flex items-center justify-between mt-2">
                            <span className="text-xs text-muted-foreground">
                              {getTimeAgo(event.createdAt)}
                            </span>
                            {!event.read && (
                              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}