import { useState, useEffect } from "react";
import { 
  Bot, 
  Activity, 
  Play, 
  Pause,
  BarChart3,
  FolderOpen,
  Monitor,
  Users,
  MessageSquare,
  Sun,
  Moon,
  Layers3,
  Search,
  Menu,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { useTheme } from "next-themes";
import { TaskSidebar } from "@/features/dashboard/components/TaskSidebar";
import { TaskDetailView } from "@/features/dashboard/components/TaskDetailView";
import { PMChatInterface } from "@/features/chat/PMChatInterface";
import { TodayView } from "@/features/dashboard/components/TodayView";
import { PriorityLanes } from "@/features/dashboard/components/PriorityLanes";
import { NotificationCenter } from "@/features/notifications/NotificationCenter";
import { ActivityIndicator, AgentActivityPulse } from "@/features/dashboard/components/ActivityIndicator";
import { ConnectionStatus } from "@/features/dashboard/components/ConnectionStatus";
import { useAgentStatusesQuery, useTasksQuery } from "@/api/useCommandCenterApi";
import type { Task } from "@shared/schema";

export default function Dashboard() {
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [activeView, setActiveView] = useState("today");
  const [chatExpanded, setChatExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [priorityFilter, setPriorityFilter] = useState<string | null>(null);
  const { theme, setTheme } = useTheme();

  const { data: agentData } = useAgentStatusesQuery({
    refetchInterval: 3000,
    refetchIntervalInBackground: true,
  });
  const agents = agentData ?? [];

  const { data: taskData } = useTasksQuery({
    refetchInterval: 5000,
    refetchIntervalInBackground: true,
  });
  const tasks = taskData ?? [];

  const activeAgentsCount = agents.filter(agent => agent.status === "active").length;
  const inProgressTasks = tasks.filter(task => task.status === "in_progress").length;

  const handleTaskSelect = (task: Task) => {
    setSelectedTask(task);
  };

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  // Check for mobile viewport
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);
    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

  return (
    <div className="h-screen bg-background text-foreground flex flex-col">
      {/* Top Status Bar - Mobile Optimized */}
      <div className="h-16 md:h-14 glass-effect border-b border-border/50 flex items-center justify-between px-4 md:px-6 backdrop-blur-xl animate-fade-in-down" style={{boxShadow: 'var(--shadow-md)'}}>
        <div className="flex items-center space-x-2 md:space-x-4">
          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="md:hidden h-10 w-10 p-0"
            data-testid="mobile-menu-toggle"
          >
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
          
          <div className="flex items-center space-x-2 md:space-x-3">
            <div className="w-8 h-8 md:w-10 md:h-10 bg-premium-gradient rounded-xl flex items-center justify-center shadow-md hover:scale-105 transition-all duration-300">
              <Bot className="h-4 w-4 md:h-5 md:w-5 text-white" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-lg md:text-xl font-bold gradient-text" data-testid="app-title">
                DockDirect
              </h1>
              <p className="text-xs text-muted-foreground font-medium hidden md:block">AI Agent PM Dashboard</p>
            </div>
          </div>
          {/* Desktop Status Info - Hidden on Mobile */}
          <div className="hidden lg:flex items-center space-x-6">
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
                <div className="flex items-center space-x-2">
                  <Badge variant="secondary" className="font-mono">{inProgressTasks}</Badge>
                  <span className="text-sm text-muted-foreground">in progress</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge variant="secondary" className="font-mono">{tasks.filter(task => task.status === "pending_review").length}</Badge>
                  <span className="text-sm text-muted-foreground">pending review</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge variant="destructive" className="font-mono">{tasks.filter(task => task.priority === "urgent").length}</Badge>
                  <span className="text-sm text-muted-foreground">urgent</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2 md:space-x-3">
          {/* Mobile Quick Actions */}
          <div className="flex items-center space-x-1 md:hidden">
            <Badge variant="secondary" className="text-xs px-2 py-1" data-testid="mobile-task-count">
              {inProgressTasks}
            </Badge>
            <ActivityIndicator status={activeAgentsCount > 0 ? "active" : "idle"} size="sm" />
          </div>
          
          <Button
            variant="outline"
            size="sm"
            onClick={toggleTheme}
            className="premium-button glass-effect hover:scale-105 h-10 w-10 p-0 md:h-8 md:w-8"
            data-testid="theme-toggle"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </Button>
          
          <div className="hidden sm:block">
            <NotificationCenter />
          </div>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => setChatExpanded(!chatExpanded)}
            className="text-muted-foreground h-10 md:h-8"
            data-testid="chat-toggle"
          >
            <MessageSquare className="h-4 w-4 mr-0 md:mr-2" />
            <span className="hidden md:inline">{chatExpanded ? 'Minimize Chat' : 'Expand Chat'}</span>
          </Button>
          
          <div className="hidden md:flex items-center space-x-3">
            <ConnectionStatus />
            <Separator orientation="vertical" className="h-4" />
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium hidden lg:inline" data-testid="user-name">
                Alex Chen
              </span>
              <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
                <span className="text-sm font-medium text-muted-foreground">AC</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area - Mobile Responsive */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden" style={{ paddingBottom: chatExpanded ? (isMobile ? '50vh' : '400px') : (isMobile ? '100px' : '120px') }}>
        {/* Left Sidebar - Active Tasks - Mobile Responsive */}
        <div className={`
          ${sidebarOpen ? 'block' : 'hidden'} md:block
          ${isMobile ? 'absolute inset-0 z-30 bg-background' : 'w-80 border-r border-border/50'}
          glass-effect flex flex-col backdrop-blur-sm animate-slide-in-left
        `}>
          <div className="p-4 md:p-5 border-b border-border/50 bg-premium-gradient-subtle">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold text-foreground flex items-center">
                <FolderOpen className="h-5 w-5 mr-2" />
                Active Tasks
              </h2>
              <div className="flex items-center space-x-2">
                {isMobile && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSidebarOpen(false)}
                    className="h-8 w-8 p-0"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
                <Badge variant="secondary" className="bg-primary/10 text-primary">
                  {tasks.length}
                </Badge>
                <div className="hidden md:flex items-center space-x-2">
                  <ActivityIndicator status="active" size="sm" />
                  <span className="text-xs text-muted-foreground">Live</span>
                </div>
              </div>
            </div>
          </div>
          <TaskSidebar 
            selectedTask={selectedTask} 
            onTaskSelect={(task) => {
              handleTaskSelect(task);
              if (isMobile) setSidebarOpen(false);
            }}
            compact={true}
          />
        </div>

        {/* Main Content Panel - Mobile Responsive */}
        <div className="flex-1 bg-premium-gradient-subtle flex flex-col animate-fade-in-up">
          {/* Tab Navigation */}
          <Tabs value={activeView} onValueChange={setActiveView} className="flex-1 flex flex-col">
            <div className="glass-effect border-b border-border/50">
              <TabsList className="bg-transparent border-none h-12 md:h-12 p-0 m-0 w-full justify-start premium-scroll overflow-x-auto">
                <TabsTrigger 
                  value="today" 
                  className="data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm rounded-none border-r border-border px-3 md:px-6 min-w-0 flex-shrink-0"
                >
                  <Activity className="h-4 w-4 mr-1 md:mr-2" />
                  <span className="hidden sm:inline">Today</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="priority" 
                  className="data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm rounded-none border-r border-border px-3 md:px-6 min-w-0 flex-shrink-0"
                >
                  <Layers3 className="h-4 w-4 mr-1 md:mr-2" />
                  <span className="hidden sm:inline">Priority</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="tasks" 
                  className="data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm rounded-none border-r border-border px-3 md:px-6 min-w-0 flex-shrink-0"
                >
                  <Monitor className="h-4 w-4 mr-1 md:mr-2" />
                  <span className="hidden sm:inline">Details</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="agents"
                  className="data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm rounded-none border-r border-border px-3 md:px-6 min-w-0 flex-shrink-0"
                >
                  <Users className="h-4 w-4 mr-1 md:mr-2" />
                  <span className="hidden sm:inline">Agents</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="metrics"
                  className="data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm rounded-none px-3 md:px-6 min-w-0 flex-shrink-0"
                >
                  <BarChart3 className="h-4 w-4 mr-1 md:mr-2" />
                  <span className="hidden sm:inline">Metrics</span>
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
                  {/* Search Bar for Priority Lanes - Mobile Optimized */}
                  <div className="p-3 md:p-4 border-b border-border bg-card">
                    <div className="relative max-w-md">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                      <Input
                        type="text"
                        placeholder={isMobile ? "Search tasks..." : "Search tasks across all priorities..."}
                        className="pl-10 h-10 md:h-9"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        data-testid="priority-search"
                      />
                    </div>
                  </div>
                  <div className="flex-1">
                    <PriorityLanes
                      onTaskSelect={handleTaskSelect}
                      isMobile={isMobile}
                      searchQuery={searchQuery} 
                      priorityFilter={priorityFilter}
                      onPriorityFilter={setPriorityFilter}
                    />
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="tasks" className="m-0 h-full">
                <TaskDetailView selectedTask={selectedTask} />
              </TabsContent>
              
              <TabsContent value="agents" className="m-0 h-full">
                <div className="p-4 md:p-6 h-full overflow-auto">
                  <h3 className="text-lg md:text-xl font-semibold text-foreground mb-4 md:mb-6">Agent Control Panel</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                    {agents.map((agent) => (
                      <div key={agent.type} className="bg-card border border-border rounded-lg p-4 md:p-6">
                        <div className="flex items-center justify-between mb-3 md:mb-4">
                          <h4 className="text-base md:text-lg font-semibold">{agent.type}</h4>
                          <Badge variant={agent.status === 'active' ? 'default' : 'secondary'}>
                            {agent.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3 md:mb-2">
                          Current: {agent.currentTask || 'Idle'}
                        </p>
                        <div className="flex space-x-2">
                          <Button size={isMobile ? "default" : "sm"} variant="outline" className="flex-1 md:flex-none">
                            <Play className="h-4 w-4 mr-1" />
                            <span className="hidden sm:inline">Start</span>
                          </Button>
                          <Button size={isMobile ? "default" : "sm"} variant="outline" className="flex-1 md:flex-none">
                            <Pause className="h-4 w-4 mr-1" />
                            <span className="hidden sm:inline">Pause</span>
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="metrics" className="m-0 h-full">
                <div className="p-4 md:p-6 h-full overflow-auto">
                  <h3 className="text-lg md:text-xl font-semibold text-foreground mb-4 md:mb-6">Execution Metrics</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                    <div className="bg-card border border-border rounded-lg p-4 md:p-6">
                      <h4 className="text-sm font-medium text-muted-foreground mb-2">Auto-merge Rate</h4>
                      <div className="text-2xl md:text-3xl font-bold text-green-600">87%</div>
                      <p className="text-xs text-muted-foreground mt-1">+5% from last week</p>
                    </div>
                    <div className="bg-card border border-border rounded-lg p-4 md:p-6">
                      <h4 className="text-sm font-medium text-muted-foreground mb-2">Avg Quality Score</h4>
                      <div className="text-2xl md:text-3xl font-bold text-blue-600">84</div>
                      <p className="text-xs text-muted-foreground mt-1">+2 points from last week</p>
                    </div>
                    <div className="bg-card border border-border rounded-lg p-4 md:p-6">
                      <h4 className="text-sm font-medium text-muted-foreground mb-2">Tasks Completed</h4>
                      <div className="text-2xl md:text-3xl font-bold text-purple-600">23</div>
                      <p className="text-xs text-muted-foreground mt-1">This week</p>
                    </div>
                  </div>
                </div>
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </div>

      {/* Bottom Chat Interface - Mobile Optimized */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-background border-t border-border transition-all duration-300 ease-in-out" 
           style={{ height: chatExpanded ? (isMobile ? '50vh' : '400px') : (isMobile ? '100px' : '120px') }}>
        <PMChatInterface 
          expanded={chatExpanded} 
          onToggleExpanded={setChatExpanded}
          selectedTask={selectedTask}
        />
      </div>
    </div>
  );
}





