import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { 
  Bot, 
  GitBranch, 
  Activity, 
  Settings, 
  Play, 
  Pause,
  BarChart3,
  FolderOpen,
  Terminal,
  Monitor,
  Users,
  MessageSquare,
  Sun,
  Moon,
  ChevronRight,
  ChevronLeft,
  Layers3,
  Search
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { useTheme } from "next-themes";
import { TaskSidebar } from "@/components/TaskSidebar";
import { TaskDetailView } from "@/components/TaskDetailView";
import { PMChatInterface } from "@/components/PMChatInterface";
import { TodayView } from "@/components/TodayView";
import { PriorityLanes } from "@/components/PriorityLanes";
import { NotificationCenter } from "@/components/NotificationCenter";
import { ActivityIndicator, AgentActivityPulse, LiveCounter, RecentlyUpdatedBadge } from "@/components/ActivityIndicator";
import { ConnectionStatus, LiveDataIndicator } from "@/components/ConnectionStatus";
import type { Task, AgentStatus } from "@shared/schema";

export default function Dashboard() {
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [activeView, setActiveView] = useState("today");
  const [chatExpanded, setChatExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { theme, setTheme } = useTheme();

  const { data: agents = [] } = useQuery<AgentStatus[]>({
    queryKey: ["/api/agents"],
    refetchInterval: 3000, // Poll every 3 seconds for agent status
  });

  const { data: tasks = [] } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
    refetchInterval: 5000, // Poll every 5 seconds for task updates
  });

  const activeAgentsCount = agents.filter(agent => agent.status === "active").length;
  const inProgressTasks = tasks.filter(task => task.status === "in_progress").length;

  const handleTaskSelect = (task: Task) => {
    setSelectedTask(task);
  };

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  return (
    <div className="h-screen bg-background text-foreground flex flex-col">
      {/* Top Status Bar */}
      <div className="h-14 glass-effect border-b border-border/50 flex items-center justify-between px-6 backdrop-blur-xl animate-fade-in-down" style={{boxShadow: 'var(--shadow-md)'}}>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-premium-gradient rounded-xl flex items-center justify-center shadow-md hover:scale-105 transition-all duration-300">
              <Bot className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold gradient-text" data-testid="app-title">
                DockDirect
              </h1>
              <p className="text-xs text-muted-foreground font-medium">AI Agent PM Dashboard</p>
            </div>
          </div>
          <Separator orientation="vertical" className="h-6" />
          <div className="flex items-center space-x-6">
            {/* Live Agent Status */}
            <div className="flex items-center space-x-3">
              {agents.map((agent) => (
                <AgentActivityPulse
                  key={agent.type}
                  agentType={agent.type}
                  isActive={agent.status === "active"}
                  lastActivity={agent.lastActivity}
                  className="text-xs"
                />
              ))}
              <div className="flex items-center space-x-2">
                <ActivityIndicator status={activeAgentsCount > 0 ? "active" : "idle"} size="sm" />
                <span className="text-sm text-muted-foreground" data-testid="agents-status">
                  {activeAgentsCount}/3 active
                </span>
              </div>
            </div>
            
            {/* Live Task Counters */}
            <div className="flex items-center space-x-4">
              <LiveCounter 
                count={inProgressTasks} 
                label="in progress" 
                trend={inProgressTasks > 0 ? "up" : "stable"}
                className="text-muted-foreground"
              />
              <LiveCounter 
                count={tasks.filter(task => task.status === "pending_review").length} 
                label="pending review" 
                className="text-muted-foreground"
              />
              <LiveCounter 
                count={tasks.filter(task => task.priority === "urgent").length} 
                label="urgent" 
                trend={tasks.filter(task => task.priority === "urgent").length > 0 ? "up" : "stable"}
                className="text-muted-foreground"
              />
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <Button
            variant="outline"
            size="sm"
            onClick={toggleTheme}
            className="premium-button glass-effect hover:scale-105"
            data-testid="theme-toggle"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </Button>
          <NotificationCenter />
          <Button
            variant="outline"
            size="sm"
            onClick={() => setChatExpanded(!chatExpanded)}
            className="text-muted-foreground"
          >
            <MessageSquare className="h-4 w-4 mr-2" />
            {chatExpanded ? 'Minimize Chat' : 'Expand Chat'}
          </Button>
          <div className="flex items-center space-x-3">
            <ConnectionStatus />
            <Separator orientation="vertical" className="h-4" />
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium" data-testid="user-name">
                Alex Chen
              </span>
              <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
                <span className="text-sm font-medium text-muted-foreground">AC</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden" style={{ paddingBottom: chatExpanded ? '400px' : '120px' }}>
        {/* Left Sidebar - Active Tasks */}
        <div className="w-80 glass-effect border-r border-border/50 flex flex-col backdrop-blur-sm animate-slide-in-left">
          <div className="p-5 border-b border-border/50 bg-premium-gradient-subtle">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold text-foreground flex items-center">
                <FolderOpen className="h-5 w-5 mr-2" />
                Active Tasks
              </h2>
              <div className="flex items-center space-x-2">
                <Badge variant="secondary" className="bg-primary/10 text-primary">
                  {tasks.length}
                </Badge>
                <LiveDataIndicator 
                  isPolling={true} 
                  lastFetch={new Date()} 
                  className="text-xs"
                />
              </div>
            </div>
          </div>
          <TaskSidebar 
            selectedTask={selectedTask} 
            onTaskSelect={handleTaskSelect}
            compact={true}
          />
        </div>

        {/* Main Content Panel */}
        <div className="flex-1 bg-premium-gradient-subtle flex flex-col animate-fade-in-up">
          {/* Tab Navigation */}
          <Tabs value={activeView} onValueChange={setActiveView} className="flex-1 flex flex-col">
            <div className="glass-effect border-b border-border/50">
              <TabsList className="bg-transparent border-none h-12 p-0 m-0 w-full justify-start premium-scroll">
                <TabsTrigger 
                  value="today" 
                  className="data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm rounded-none border-r border-border px-6"
                >
                  <Activity className="h-4 w-4 mr-2" />
                  Today
                </TabsTrigger>
                <TabsTrigger 
                  value="priority" 
                  className="data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm rounded-none border-r border-border px-6"
                >
                  <Layers3 className="h-4 w-4 mr-2" />
                  Priority Lanes
                </TabsTrigger>
                <TabsTrigger 
                  value="tasks" 
                  className="data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm rounded-none border-r border-border px-6"
                >
                  <Monitor className="h-4 w-4 mr-2" />
                  Task Details
                </TabsTrigger>
                <TabsTrigger 
                  value="agents"
                  className="data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm rounded-none border-r border-border px-6"
                >
                  <Users className="h-4 w-4 mr-2" />
                  Agent Control
                </TabsTrigger>
                <TabsTrigger 
                  value="metrics"
                  className="data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm rounded-none px-6"
                >
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Metrics
                </TabsTrigger>
              </TabsList>
            </div>

            {/* Tab Content */}
            <div className="flex-1 bg-background overflow-hidden">
              <TabsContent value="today" className="m-0 h-full">
                <TodayView onTaskSelect={handleTaskSelect} />
              </TabsContent>
              
              <TabsContent value="priority" className="m-0 h-full">
                <div className="h-full flex flex-col">
                  {/* Search Bar for Priority Lanes */}
                  <div className="p-4 border-b border-border bg-card">
                    <div className="relative max-w-md">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                      <Input
                        type="text"
                        placeholder="Search tasks across all priorities..."
                        className="pl-10"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        data-testid="priority-search"
                      />
                    </div>
                  </div>
                  <div className="flex-1">
                    <PriorityLanes onTaskSelect={handleTaskSelect} searchQuery={searchQuery} />
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="tasks" className="m-0 h-full">
                <TaskDetailView selectedTask={selectedTask} />
              </TabsContent>
              
              <TabsContent value="agents" className="m-0 h-full">
                <div className="p-6 h-full overflow-auto">
                  <h3 className="text-xl font-semibold text-foreground mb-6">Agent Control Panel</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {agents.map((agent) => (
                      <div key={agent.type} className="bg-card border border-border rounded-lg p-6">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="text-lg font-semibold">{agent.type}</h4>
                          <Badge variant={agent.status === 'active' ? 'default' : 'secondary'}>
                            {agent.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          Current: {agent.currentTask || 'Idle'}
                        </p>
                        <div className="flex space-x-2">
                          <Button size="sm" variant="outline">
                            <Play className="h-4 w-4 mr-1" />
                            Start
                          </Button>
                          <Button size="sm" variant="outline">
                            <Pause className="h-4 w-4 mr-1" />
                            Pause
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="metrics" className="m-0 h-full">
                <div className="p-6 h-full overflow-auto">
                  <h3 className="text-xl font-semibold text-foreground mb-6">Execution Metrics</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div className="bg-card border border-border rounded-lg p-6">
                      <h4 className="text-sm font-medium text-muted-foreground mb-2">Auto-merge Rate</h4>
                      <div className="text-3xl font-bold text-green-600">87%</div>
                      <p className="text-xs text-muted-foreground mt-1">+5% from last week</p>
                    </div>
                    <div className="bg-card border border-border rounded-lg p-6">
                      <h4 className="text-sm font-medium text-muted-foreground mb-2">Avg Quality Score</h4>
                      <div className="text-3xl font-bold text-blue-600">84</div>
                      <p className="text-xs text-muted-foreground mt-1">+2 points from last week</p>
                    </div>
                    <div className="bg-card border border-border rounded-lg p-6">
                      <h4 className="text-sm font-medium text-muted-foreground mb-2">Tasks Completed</h4>
                      <div className="text-3xl font-bold text-purple-600">23</div>
                      <p className="text-xs text-muted-foreground mt-1">This week</p>
                    </div>
                  </div>
                </div>
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </div>

      {/* Bottom Chat Interface - ChatGPT Style */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border transition-all duration-300 ease-in-out" 
           style={{ height: chatExpanded ? '400px' : '120px' }}>
        <PMChatInterface 
          expanded={chatExpanded} 
          onToggleExpanded={setChatExpanded}
          selectedTask={selectedTask}
          onTaskSelect={handleTaskSelect}
        />
      </div>
    </div>
  );
}