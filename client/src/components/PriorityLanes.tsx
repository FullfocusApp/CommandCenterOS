import { useState, ReactNode } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  DndContext, 
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  useDroppable,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import { 
  AlertTriangle, 
  Zap, 
  Clock, 
  Circle,
  Plus,
  Filter
} from "lucide-react";
import { TaskCard } from "@/components/TaskCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Task, TaskPriority } from "@shared/schema";

interface PriorityLanesProps {
  onTaskSelect: (task: Task) => void;
  searchQuery?: string;
  isMobile?: boolean;
  priorityFilter?: string | null;
  onPriorityFilter?: (priority: string | null) => void;
}

const PRIORITIES: { 
  key: TaskPriority; 
  label: string; 
  color: string;
  bgColor: string;
  icon: ReactNode;
  description: string;
}[] = [
  {
    key: "urgent",
    label: "Urgent",
    color: "text-red-700 dark:text-red-400",
    bgColor: "bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800",
    icon: <AlertTriangle className="h-4 w-4" />,
    description: "Critical issues requiring immediate attention"
  },
  {
    key: "high",
    label: "High",
    color: "text-orange-700 dark:text-orange-400",
    bgColor: "bg-orange-50 border-orange-200 dark:bg-orange-900/20 dark:border-orange-800",
    icon: <Zap className="h-4 w-4" />,
    description: "Important tasks with tight deadlines"
  },
  {
    key: "medium",
    label: "Medium",
    color: "text-blue-700 dark:text-blue-400",
    bgColor: "bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800",
    icon: <Clock className="h-4 w-4" />,
    description: "Standard priority work items"
  },
  {
    key: "low",
    label: "Low",
    color: "text-gray-700 dark:text-gray-400",
    bgColor: "bg-gray-50 border-gray-200 dark:bg-gray-900/20 dark:border-gray-800",
    icon: <Circle className="h-4 w-4" />,
    description: "Nice-to-have improvements"
  }
];

// Droppable Lane Component with visual feedback
interface DroppableLaneProps {
  priority: {
    key: TaskPriority;
    label: string;
    color: string;
    bgColor: string;
    icon: ReactNode;
    description: string;
  };
  tasks: Task[];
  onTaskSelect: (task: Task) => void;
  activeTask: Task | null;
  isMobile?: boolean;
  isFiltered?: boolean;
  onPriorityClick?: (priority: TaskPriority) => void;
}

function DroppableLane({ priority, tasks, onTaskSelect, activeTask, isMobile = false, isFiltered = false, onPriorityClick }: DroppableLaneProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: priority.key,
  });

  const overdueTasks = tasks.filter(task => 
    task.dueDate && new Date(task.dueDate) < new Date()
  ).length;

  return (
    <div
      ref={setNodeRef}
      className={`
        min-h-80 md:min-h-96 rounded-xl border-2 border-dashed transition-all duration-200
        ${priority.bgColor}
        ${isOver 
          ? 'border-blue-400 dark:border-blue-400 bg-blue-50/80 dark:bg-blue-900/40 md:scale-105 shadow-lg' 
          : ''
        }
      `}
      data-testid={`priority-lane-${priority.key}`}
    >
      {/* Lane Header - Mobile Optimized - Now Clickable */}
      <div 
        className={`p-3 md:p-4 border-b border-border/50 transition-all duration-200 cursor-pointer hover:bg-muted/20 ${
          isFiltered 
            ? 'bg-primary/10 border-primary/30 shadow-md' 
            : ''
        }`}
        onClick={() => onPriorityClick?.(priority.key)}
        data-testid={`priority-header-${priority.key}`}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onPriorityClick?.(priority.key);
          }
        }}
        aria-label={`Filter tasks by ${priority.label} priority`}
      >
        <div className="flex items-center justify-between mb-2">
          <div className={`flex items-center space-x-2 ${priority.color} ${isFiltered ? 'font-bold' : ''}`}>
            {priority.icon}
            <h3 className="font-semibold text-sm md:text-base">{priority.label}</h3>
            {isFiltered && (
              <Badge variant="default" className="text-xs ml-2 bg-primary text-primary-foreground">
                Active Filter
              </Badge>
            )}
          </div>
          <div className="flex items-center space-x-2">
            <Badge variant="secondary" className="text-xs px-2 py-1" data-testid={`task-count-${priority.key}`}>
              {tasks.length}
            </Badge>
            {overdueTasks > 0 && (
              <Badge variant="destructive" className="text-xs px-2 py-1" data-testid={`overdue-count-${priority.key}`}>
                {overdueTasks} overdue
              </Badge>
            )}
          </div>
        </div>
        <p className="text-xs text-muted-foreground hidden md:block">
          {priority.description}
        </p>
        {isOver && (
          <div className="mt-2 text-xs font-medium text-blue-600 dark:text-blue-400">
            Drop task to change priority to {priority.label.toLowerCase()}
          </div>
        )}
      </div>

      {/* Task Cards - Mobile Optimized */}
      <div className="p-3 md:p-4">
        <SortableContext 
          items={tasks.map(task => task.id)} 
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-2 md:space-y-3">
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onClick={onTaskSelect}
                isDragging={activeTask?.id === task.id}
                isMobile={isMobile}
              />
            ))}
            
            {tasks.length === 0 && (
              <div className="text-center py-6 md:py-8 text-muted-foreground">
                <div className="w-10 h-10 md:w-12 md:h-12 mx-auto mb-3 rounded-full bg-muted flex items-center justify-center">
                  {priority.icon}
                </div>
                <p className="text-sm">No {priority.label.toLowerCase()} tasks</p>
                <p className="text-xs hidden md:block">Drag tasks here to change priority</p>
                <p className="text-xs md:hidden">Tap to view or edit tasks</p>
              </div>
            )}
          </div>
        </SortableContext>
      </div>
    </div>
  );
}

export function PriorityLanes({ onTaskSelect, searchQuery = "", isMobile = false, priorityFilter = null, onPriorityFilter }: PriorityLanesProps) {
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: tasks = [], isLoading } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
  });

  const updatePriorityMutation = useMutation({
    mutationFn: async ({ taskId, priority }: { taskId: string; priority: TaskPriority }) => {
      const response = await apiRequest("PATCH", `/api/tasks/${taskId}/priority`, {
        priority,
      });
      return response.json();
    },
    onSuccess: (updatedTask, { priority }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      toast({
        title: "Priority Updated",
        description: `Task "${updatedTask.title}" moved to ${priority} priority.`,
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update task priority. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Handle priority filter click
  const handlePriorityClick = (priority: TaskPriority) => {
    if (priorityFilter === priority) {
      // If clicking the same priority, clear the filter
      onPriorityFilter?.(null);
    } else {
      // Set new priority filter
      onPriorityFilter?.(priority);
    }
  };

  // Filter tasks based on search query and priority filter
  const filteredTasks = tasks.filter(task => {
    // Search query filter
    const matchesSearch = searchQuery === "" || 
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.id.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Priority filter
    const matchesPriority = priorityFilter === null || 
      (task.priority || 'medium') === priorityFilter;
    
    return matchesSearch && matchesPriority;
  });

  // Group tasks by priority with smart sorting within each lane
  const tasksByPriority = PRIORITIES.reduce((acc, priority) => {
    const priorityTasks = filteredTasks
      .filter(task => (task.priority || 'medium') === priority.key)
      .sort((a, b) => {
        // Sort by status priority: in_progress > pending_review > changes_requested > approved > auto_merged
        const statusOrder = {
          "in_progress": 5,
          "pending_review": 4,
          "changes_requested": 3,
          "approved": 2,
          "auto_merged": 1
        };
        
        const aStatus = statusOrder[a.status as keyof typeof statusOrder] || 0;
        const bStatus = statusOrder[b.status as keyof typeof statusOrder] || 0;
        
        if (aStatus !== bStatus) {
          return bStatus - aStatus;
        }
        
        // Secondary sort by execution quality (lower quality needs more attention)
        if (a.execQuality !== b.execQuality) {
          return a.execQuality - b.execQuality;
        }
        
        // Tertiary sort by due date (nearest first)
        if (a.dueDate && b.dueDate) {
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        }
        if (a.dueDate && !b.dueDate) return -1;
        if (!a.dueDate && b.dueDate) return 1;
        
        // Final sort by update time (most recent first)
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      });

    acc[priority.key] = priorityTasks;
    return acc;
  }, {} as Record<TaskPriority, Task[]>);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      // Disable drag on mobile to prevent conflicts with scrolling
      activationConstraint: isMobile ? { distance: 15 } : { distance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const task = filteredTasks.find(t => t.id === event.active.id);
    setActiveTask(task || null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const taskId = active.id as string;
    const task = filteredTasks.find(t => t.id === taskId);
    
    if (!task) return;

    let targetPriority: TaskPriority | null = null;

    // Check if dropped over a priority lane directly
    if (PRIORITIES.some(p => p.key === over.id)) {
      targetPriority = over.id as TaskPriority;
    } else {
      // Check if dropped over a task - infer priority from target task's lane
      const targetTask = filteredTasks.find(t => t.id === over.id);
      if (targetTask) {
        targetPriority = targetTask.priority || 'medium';
      }
    }

    if (!targetPriority) return;

    // Only update if priority actually changed
    const currentPriority = task.priority || 'medium';
    if (currentPriority !== targetPriority) {
      updatePriorityMutation.mutate({ taskId, priority: targetPriority });
    }
  };

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="animate-pulse">
          <div className={`grid gap-4 md:gap-6 ${
            isMobile 
              ? 'grid-cols-1' 
              : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4'
          }`}>
            {PRIORITIES.map((priority) => (
              <div key={priority.key} className="w-full h-80 md:h-96 bg-muted rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="h-full overflow-auto">
        <div className="p-3 md:p-6">
          {/* Header - Mobile Responsive */}
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 md:mb-6 space-y-3 md:space-y-0">
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-foreground">Priority Lanes</h2>
              {priorityFilter && (
                <div className="flex items-center space-x-2 mt-2">
                  <Badge variant="default" className="bg-primary text-primary-foreground" data-testid="active-filter-badge">
                    Filtering: {PRIORITIES.find(p => p.key === priorityFilter)?.label} Priority
                  </Badge>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => onPriorityFilter?.(null)}
                    className="h-6 px-2 text-xs"
                    data-testid="clear-filter-button"
                  >
                    Clear Filter
                  </Button>
                </div>
              )}
              <p className="text-sm text-muted-foreground mt-1 hidden md:block">
                {priorityFilter 
                  ? "Click priority headers to change filter or clear to show all tasks."
                  : "Click priority headers to filter tasks. Drag between lanes to change priority."
                }
              </p>
              <p className="text-xs text-muted-foreground mt-1 md:hidden">
                {priorityFilter 
                  ? "Tap headers to filter or clear to show all."
                  : "Tap headers to filter. Tasks sorted by priority."
                }
              </p>
            </div>
            <div className="flex items-center space-x-2 md:space-x-3">
              <Button variant="outline" size={isMobile ? "default" : "sm"} className="flex items-center space-x-2 h-10 md:h-9">
                <Filter className="h-4 w-4" />
                <span className="hidden sm:inline">Filter</span>
              </Button>
              <Button size={isMobile ? "default" : "sm"} className="flex items-center space-x-2 h-10 md:h-9" data-testid="add-task">
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">New Task</span>
              </Button>
            </div>
          </div>

          {/* Priority Lanes - Mobile Responsive Grid */}
          <div className={`grid gap-4 md:gap-6 ${
            isMobile 
              ? 'grid-cols-1' 
              : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4'
          }`}>
            {PRIORITIES.map((priority) => (
              <DroppableLane
                key={priority.key}
                priority={priority}
                tasks={tasksByPriority[priority.key]}
                onTaskSelect={onTaskSelect}
                activeTask={activeTask}
                isMobile={isMobile}
                isFiltered={priorityFilter === priority.key}
                onPriorityClick={handlePriorityClick}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Drag Overlay - Disabled on Mobile */}
      {!isMobile && (
        <DragOverlay>
          {activeTask ? (
            <TaskCard
              task={activeTask}
              onClick={onTaskSelect}
              isDragging={true}
              isMobile={isMobile}
            />
          ) : null}
        </DragOverlay>
      )}
    </DndContext>
  );
}