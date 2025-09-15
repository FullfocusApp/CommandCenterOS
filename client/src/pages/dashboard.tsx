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
  ChevronLeft
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable";
import { useTheme } from "next-themes";
import { TaskSidebar } from "@/components/TaskSidebar";
import { TaskDetailView } from "@/components/TaskDetailView";
import { PMChatInterface } from "@/components/PMChatInterface";
// import { AgentControlPanel } from "@/components/AgentControlPanel";
import { TodayView } from "@/components/TodayView";
import type { Task, AgentStatus } from "@shared/schema";

export default function Dashboard() {
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [activeView, setActiveView] = useState("today");
  const [rightPanelOpen, setRightPanelOpen] = useState(true);
  const [rightPanelTab, setRightPanelTab] = useState("chat");
  const { theme, setTheme } = useTheme();

  const { data: agents = [] } = useQuery<AgentStatus[]>({
    queryKey: ["/api/agents"],
  });

  const { data: tasks = [] } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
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
      <div className="h-12 bg-card border-b border-border flex items-center justify-between px-4 shadow-sm">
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
          <Separator orientation="vertical" className="h-6" />
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full ${activeAgentsCount > 0 ? 'bg-green-500' : 'bg-gray-400'} animate-pulse`}></div>
              <span className="text-sm text-muted-foreground" data-testid="agents-status">
                {activeAgentsCount}/3 agents active
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <Activity className="h-4 w-4 text-blue-500" />
              <span className="text-sm text-muted-foreground">
                {inProgressTasks} tasks in progress
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-3">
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
          <Button
            variant="outline"
            size="sm"
            onClick={() => setRightPanelOpen(!rightPanelOpen)}
            className="text-muted-foreground"
          >
            {rightPanelOpen ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            Chat
          </Button>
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

      {/* Main Content with Resizable Panels */}
      <div className="flex-1 flex">
        <ResizablePanelGroup direction="horizontal" className="h-full">
          {/* Left Panel - Active Tasks */}
          <ResizablePanel defaultSize={25} minSize={20} maxSize={35}>
            <div className="h-full bg-card border-r border-border flex flex-col">
              <div className="p-4 border-b border-border">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-lg font-semibold text-foreground flex items-center">
                    <FolderOpen className="h-5 w-5 mr-2" />
                    Active Tasks
                  </h2>
                  <Badge variant="secondary" className="bg-primary/10 text-primary">
                    {tasks.length}
                  </Badge>
                </div>
              </div>
              <TaskSidebar 
                selectedTask={selectedTask} 
                onTaskSelect={handleTaskSelect}
                compact={true}
              />
            </div>
          </ResizablePanel>

          <ResizableHandle />

          {/* Center Panel - Main Content */}
          <ResizablePanel defaultSize={rightPanelOpen ? 50 : 75} minSize={40}>
            <div className="h-full bg-background flex flex-col">
              {/* Tab Navigation */}
              <Tabs value={activeView} onValueChange={setActiveView} className="flex-1 flex flex-col">
                <div className="bg-card border-b border-border">
                  <TabsList className="bg-transparent border-none h-12 p-0 m-0 w-full justify-start">
                    <TabsTrigger 
                      value="today" 
                      className="data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm rounded-none border-r border-border px-6"
                    >
                      <Activity className="h-4 w-4 mr-2" />
                      Today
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
                  
                  <TabsContent value="tasks" className="m-0 h-full">
                    <TaskDetailView selectedTask={selectedTask} />
                  </TabsContent>
                  
                  <TabsContent value="agents" className="m-0 h-full">
                    {/* <AgentControlPanel /> */}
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
          </ResizablePanel>

          {rightPanelOpen && (
            <>
              <ResizableHandle />
              
              {/* Right Panel - Collaboration */}
              <ResizablePanel defaultSize={25} minSize={20} maxSize={40}>
                <div className="h-full bg-card border-l border-border flex flex-col">
                  <div className="bg-card border-b border-border">
                    <div className="flex items-center justify-between p-4">
                      <h3 className="font-semibold text-foreground">Collaboration</h3>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setRightPanelOpen(false)}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                    <Tabs value={rightPanelTab} onValueChange={setRightPanelTab} className="w-full">
                      <TabsList className="bg-transparent border-none h-10 p-0 m-0 w-full justify-start px-4">
                        <TabsTrigger 
                          value="chat"
                          className="data-[state=active]:bg-background data-[state=active]:text-foreground rounded-md px-4"
                        >
                          <MessageSquare className="h-4 w-4 mr-2" />
                          Chat
                        </TabsTrigger>
                        <TabsTrigger 
                          value="activity"
                          className="data-[state=active]:bg-background data-[state=active]:text-foreground rounded-md px-4"
                        >
                          <Activity className="h-4 w-4 mr-2" />
                          Activity
                        </TabsTrigger>
                      </TabsList>
                    </Tabs>
                  </div>
                  
                  <div className="flex-1 overflow-hidden">
                    <Tabs value={rightPanelTab} className="h-full">
                      <TabsContent value="chat" className="m-0 h-full">
                        <PMChatInterface />
                      </TabsContent>
                      <TabsContent value="activity" className="m-0 h-full">
                        <div className="p-4 h-full overflow-auto">
                          <div className="space-y-4">
                            <div className="flex items-start space-x-3">
                              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                              <div>
                                <p className="text-sm text-foreground">Gemini analyzed requirements for DD-004</p>
                                <p className="text-xs text-muted-foreground">2 minutes ago</p>
                              </div>
                            </div>
                            <div className="flex items-start space-x-3">
                              <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                              <div>
                                <p className="text-sm text-foreground">Codex generated optimization patches</p>
                                <p className="text-xs text-muted-foreground">5 minutes ago</p>
                              </div>
                            </div>
                            <div className="flex items-start space-x-3">
                              <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
                              <div>
                                <p className="text-sm text-foreground">Claude completed security review</p>
                                <p className="text-xs text-muted-foreground">8 minutes ago</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </TabsContent>
                    </Tabs>
                  </div>
                </div>
              </ResizablePanel>
            </>
          )}
        </ResizablePanelGroup>
      </div>
    </div>
  );
}