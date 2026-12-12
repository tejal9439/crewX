import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  RetroWindow,
  Sticker,
  Badge,
  PixelDivider,
  Avatar,
} from '../../components/retro';
import { Button, Modal, EmptyState } from '../../components/common';
import { useTeamStore } from '../../store/teamStore';
import { useAuthStore } from '../../store/authStore';
import { useNotificationStore } from '../../store/notificationStore';
import {
  CheckSquare,
  Plus,
  Clock,
  AlertCircle,
  CheckCircle2,
  Trash2,
  ArrowRight,
  ArrowLeft,
  Calendar,
  Filter,
  Users,
  Tag,
  GripVertical,
} from 'lucide-react';

/**
 * TeamTasksPage Component
 * Palette: Red/Amber/Green Kanban columns (#ef4444, #f59e0b, #10b981)
 * Interactive HTML5 drag-and-drop Kanban board with priority, assignee,
 * deadline countdown, quick move controls, and Add Task modal.
 */
export default function TeamTasksPage() {
  const { user } = useAuthStore();
  const { tasks, addTask, updateTaskStatus, deleteTask, fetchTasks, fetchSquads, squads, activeSquad } =
    useTeamStore();
  const { addNotification } = useNotificationStore();

  useEffect(() => {
    if (squads.length === 0) {
      fetchSquads();
    }
  }, [squads.length, fetchSquads]);

  const currentSquad = activeSquad || squads[0] || { id: null, name: 'Active Squad', members: [] };

  useEffect(() => {
    if (currentSquad?.id) {
      fetchTasks(currentSquad.id);
    }
  }, [currentSquad?.id, fetchTasks]);

  const [taskList, setTaskList] = useState(tasks);
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [dragOverColumn, setDragOverColumn] = useState(null);

  // Filter / Search
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');

  // Add Task Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    status: 'todo',
    priority: 'Medium',
    assignee: user?.name || 'Tejal Sharma',
    deadline: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
    tags: 'SIH, Sprint 2',
  });

  // Sync with store
  useEffect(() => {
    setTaskList(tasks);
  }, [tasks]);

  // Column Definitions (Red / Amber / Green)
  const columns = [
    {
      id: 'todo',
      title: 'TO DO',
      accent: '#ef4444',
      badgeClass: 'bg-rose-950 text-rose-300 border-rose-500',
      description: 'Backlog items scheduled for current sprint',
    },
    {
      id: 'in-progress',
      title: 'IN PROGRESS',
      accent: '#f59e0b',
      badgeClass: 'bg-amber-950 text-amber-300 border-amber-500',
      description: 'Actively being developed and integrated',
    },
    {
      id: 'done',
      title: 'COMPLETED',
      accent: '#10b981',
      badgeClass: 'bg-emerald-950 text-emerald-300 border-emerald-500',
      description: 'Tested, code reviewed & merged',
    },
  ];

  // Filtered Tasks
  const filteredTasks = useMemo(() => {
    return taskList.filter((task) => {
      const matchesSearch =
        !searchQuery ||
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.assignee?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesPriority =
        priorityFilter === 'all' ||
        task.priority?.toLowerCase() === priorityFilter.toLowerCase();

      return matchesSearch && matchesPriority;
    });
  }, [taskList, searchQuery, priorityFilter]);

  // Drag and Drop Handlers
  const handleDragStart = (e, taskId) => {
    e.dataTransfer.setData('text/plain', taskId);
    setDraggedTaskId(taskId);
  };

  const handleDragOver = (e, columnId) => {
    e.preventDefault();
    if (dragOverColumn !== columnId) {
      setDragOverColumn(columnId);
    }
  };

  const handleDragLeave = (e, columnId) => {
    if (dragOverColumn === columnId) {
      setDragOverColumn(null);
    }
  };

  const handleDrop = (e, newStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain') || draggedTaskId;
    if (taskId) {
      handleMoveTask(taskId, newStatus);
    }
    setDraggedTaskId(null);
    setDragOverColumn(null);
  };

  // Move Task
  const handleMoveTask = async (taskId, newStatus) => {
    setTaskList((prev) =>
      prev.map((t) => (String(t.id) === String(taskId) ? { ...t, status: newStatus } : t))
    );
    try {
      await updateTaskStatus(taskId, newStatus);
    } catch {
      if (currentSquad?.id) fetchTasks(currentSquad.id);
    }
  };

  // Delete Task
  const handleDeleteTask = async (taskId) => {
    setTaskList((prev) => prev.filter((t) => String(t.id) !== String(taskId)));
    try {
      await deleteTask(taskId);
    } catch {
      if (currentSquad?.id) fetchTasks(currentSquad.id);
    }
  };

  // Add Task Submit
  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;

    const matchedMember = (currentSquad.members || []).find(
      (m) => m.name === newTask.assignee
    );

    const taskPayload = {
      teamId: currentSquad.id,
      title: newTask.title.trim(),
      description: newTask.description.trim(),
      status: newTask.status,
      priority: newTask.priority,
      assigneeId: matchedMember ? matchedMember.id : user?.id || null,
      deadline: newTask.deadline || null,
      tags: newTask.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    };

    try {
      const created = await addTask(taskPayload);
      addNotification({
        type: 'task_added',
        title: 'Sprint Task Created',
        message: `"${created.title}" added to ${created.status.toUpperCase()} column.`,
        priority: 'normal',
      });
      setIsAddModalOpen(false);
      setNewTask({
        title: '',
        description: '',
        status: 'todo',
        priority: 'Medium',
        assignee: user?.name || 'Tejal Sharma',
        deadline: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
        tags: 'SIH, Sprint 2',
      });
    } catch (err) {
      alert(err.message || 'Could not create task.');
    }
  };

  return (
    <div
      data-theme="team-tasks"
      className="min-h-screen bg-surface-dark text-neutral-100 p-4 md:p-8 font-sans transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Navigation Breadcrumb & Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-sans pb-2 border-b-2 border-black">
          <div className="flex items-center gap-2">
            <Link to="/home" className="text-slate-300 hover:text-white">
              Home
            </Link>
            <span className="text-slate-400">/</span>
            <Link to="/teams" className="text-slate-300 hover:text-white">
              Squads
            </Link>
            <span className="text-slate-400">/</span>
            <span className="text-accent font-pixel uppercase font-bold">
              Sprint Kanban Board
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant="accent" size="sm" className="bg-[#ef4444] text-white">
              THEME: RED/AMBER/GREEN KANBAN
            </Badge>

            <Button
              variant="primary"
              size="sm"
              icon={<Plus className="w-3.5 h-3.5" />}
              onClick={() => setIsAddModalOpen(true)}
            >
              Add Task
            </Button>
          </div>
        </div>

        {/* ==============================================================
            1. HEADER & SQUAD SELECTOR
           ============================================================== */}
        <div className="p-4 md:p-6 bg-surface-card border-3 border-black shadow-retro flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <Sticker size="sm" color="#ef4444" textColor="#ffffff" tilt={-1}>
                SPRINT PIPELINE
              </Sticker>
              <h1 className="font-pixel text-xl md:text-2xl text-white leading-tight">
                {currentSquad.name} Sprint Board
              </h1>
            </div>
            <p className="font-sans text-base text-slate-300 prose-measure">
              Drag-and-drop tasks across pipeline stages to synchronize sprint progress.
            </p>
          </div>

          {/* Search & Filter Bar */}
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search sprint tasks..."
              className="bg-surface-sunken border-2 border-black px-3 py-2 text-sm font-sans text-white placeholder-slate-400 focus:outline-none focus:border-accent"
            />

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="bg-surface-sunken border-2 border-black px-3 py-2 text-sm font-sans text-white focus:outline-none focus:border-accent cursor-pointer"
            >
              <option value="all">All Priorities</option>
              <option value="high">High Priority</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>

        {/* ==============================================================
            2. THREE DRAG-AND-DROP KANBAN COLUMNS (RED / AMBER / GREEN)
           ============================================================== */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
          {columns.map((col) => {
            const colTasks = filteredTasks.filter((t) => t.status === col.id);
            const isHovered = dragOverColumn === col.id;

            return (
              <div
                key={col.id}
                onDragOver={(e) => handleDragOver(e, col.id)}
                onDragLeave={(e) => handleDragLeave(e, col.id)}
                onDrop={(e) => handleDrop(e, col.id)}
                className={`bg-surface-card border-3 border-black shadow-retro flex flex-col transition-all duration-150 ${
                  isHovered ? 'ring-2 ring-white translate-y-[-2px]' : ''
                }`}
              >
                {/* Column Header (Retro Window Header) */}
                <div
                  className="p-3 border-b-2 border-black flex items-center justify-between select-none"
                  style={{ backgroundColor: col.accent, color: '#ffffff' }}
                >
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-white border border-black inline-block" />
                    <h3 className="font-pixel text-sm uppercase font-bold text-white tracking-wide">
                      {col.title}
                    </h3>
                  </div>

                  <span className="font-sans text-xs bg-black/50 text-white px-2 py-0.5 border border-black font-bold">
                    {colTasks.length} TASKS
                  </span>
                </div>

                {/* Subtitle */}
                <div className="px-3 py-2 bg-surface-sunken border-b border-neutral-800 text-xs font-sans text-slate-300">
                  {col.description}
                </div>

                {/* Droppable Task List Container */}
                <div className="p-3 space-y-3 min-h-[380px] bg-surface-sunken/40">
                  {colTasks.length === 0 ? (
                    <div className="h-48 border-2 border-dashed border-neutral-700 flex flex-col items-center justify-center text-center p-4 text-slate-300 font-sans text-sm">
                      <span className="font-pixel text-xs text-white">DROP TASKS HERE</span>
                      <span className="text-xs mt-1 text-slate-300">
                        Drag cards to update stage
                      </span>
                    </div>
                  ) : (
                    colTasks.map((task) => {
                      const isHigh = task.priority === 'High';
                      const isMedium = task.priority === 'Medium';

                      return (
                        <div
                          key={task.id}
                          draggable={true}
                          onDragStart={(e) => handleDragStart(e, task.id)}
                          className="group p-3.5 bg-surface-card border-2 border-black shadow-retro-sm hover:shadow-retro hover:border-white transition-all cursor-grab active:cursor-grabbing space-y-2.5 relative"
                        >
                          {/* Card Header: Priority & Delete */}
                          <div className="flex items-center justify-between">
                            <Badge
                              variant={
                                isHigh ? 'danger' : isMedium ? 'warning' : 'neutral'
                              }
                              size="sm"
                            >
                              {task.priority || 'Medium'}
                            </Badge>

                            <button
                              type="button"
                              onClick={() => handleDeleteTask(task.id)}
                              className="text-slate-300 hover:text-rose-400 font-sans text-sm p-1 opacity-75 group-hover:opacity-100"
                              title="Delete Task"
                            >
                              ✕
                            </button>
                          </div>

                          {/* Title & Description */}
                          <div>
                            <h4 className="font-sans text-base font-bold text-white leading-snug">
                              {task.title}
                            </h4>
                            {task.description && (
                              <p className="font-sans text-sm text-slate-300 mt-1.5 leading-relaxed">
                                {task.description}
                              </p>
                            )}
                          </div>

                          {/* Tags */}
                          {task.tags && task.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                              {task.tags.map((tag) => (
                                <span
                                  key={tag}
                                  className="text-xs font-sans bg-surface-sunken px-2 py-0.5 border border-neutral-700 text-slate-300"
                                >
                                  #{tag}
                                </span>
                              ))}
                            </div>
                          )}

                          {/* Card Footer: Assignee & Deadline */}
                          <div className="pt-2 border-t border-neutral-800 flex items-center justify-between text-xs font-sans text-slate-300">
                            <div className="flex items-center gap-1.5">
                              <Avatar
                                name={task.assignee || 'Tejal'}
                                size={22}
                                showFrame={false}
                              />
                              <span className="truncate max-w-[110px] text-slate-200 font-medium">
                                {task.assignee || 'Tejal'}
                              </span>
                            </div>

                            <span className="flex items-center gap-1 text-cyan-300 font-medium">
                              <Clock className="w-3.5 h-3.5" />
                              {task.deadline || 'Nov 02'}
                            </span>
                          </div>

                          {/* Accessible Quick-Move Buttons (for Touch / Mobile / Keyboard) */}
                          <div className="pt-1.5 flex items-center justify-end gap-1.5 opacity-85 group-hover:opacity-100 border-t border-neutral-800/60">
                            {col.id !== 'todo' && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleMoveTask(
                                    task.id,
                                    col.id === 'done' ? 'in-progress' : 'todo'
                                  )
                                }
                                className="px-2 py-1 bg-surface-sunken border border-neutral-600 hover:border-white text-xs text-slate-200 font-sans font-bold"
                                title="Move left"
                              >
                                ←
                              </button>
                            )}

                            {col.id !== 'done' && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleMoveTask(
                                    task.id,
                                    col.id === 'todo' ? 'in-progress' : 'done'
                                  )
                                }
                                className="px-2 py-1 bg-surface-sunken border border-neutral-600 hover:border-white text-xs text-slate-200 font-sans font-bold"
                                title="Move right"
                              >
                                →
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Column Footer: Quick Add Button */}
                <div className="p-2.5 border-t border-neutral-800 bg-surface-sunken">
                  <button
                    type="button"
                    onClick={() => {
                      setNewTask((prev) => ({ ...prev, status: col.id }));
                      setIsAddModalOpen(true);
                    }}
                    className="w-full py-1.5 text-xs font-sans font-semibold text-slate-200 hover:text-white border border-dashed border-neutral-600 hover:border-white transition-colors"
                  >
                    + ADD {col.title}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* ==============================================================
            3. ADD TASK MODAL
           ============================================================== */}
        {isAddModalOpen && (
          <Modal
            isOpen={isAddModalOpen}
            onClose={() => setIsAddModalOpen(false)}
            title="Create New Sprint Task"
            accent="#ef4444"
            size="md"
          >
            <form onSubmit={handleCreateTask} className="space-y-4 font-sans text-base">
              <div className="space-y-1.5">
                <label className="font-sans font-semibold text-sm text-slate-200 block">
                  TASK TITLE *
                </label>
                <input
                  type="text"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  placeholder="e.g. Wire ESP32 sensor telemetry to ROS2 node"
                  className="w-full bg-surface-sunken border-2 border-black p-2.5 text-base text-white placeholder-slate-400 focus:outline-none focus:border-accent"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-sans font-semibold text-sm text-slate-200 block">
                  DESCRIPTION
                </label>
                <textarea
                  rows={2}
                  value={newTask.description}
                  onChange={(e) =>
                    setNewTask({ ...newTask, description: e.target.value })
                  }
                  placeholder="Detailed sprint acceptance criteria..."
                  className="w-full bg-surface-sunken border-2 border-black p-2.5 text-base text-white placeholder-slate-400 focus:outline-none focus:border-accent"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="font-sans font-semibold text-sm text-slate-200 block">
                    STAGE
                  </label>
                  <select
                    value={newTask.status}
                    onChange={(e) =>
                      setNewTask({ ...newTask, status: e.target.value })
                    }
                    className="w-full bg-surface-sunken border-2 border-black p-2.5 text-base text-white focus:outline-none focus:border-accent cursor-pointer"
                  >
                    <option value="todo">To Do</option>
                    <option value="in-progress">In Progress</option>
                    <option value="done">Completed</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-sans font-semibold text-sm text-slate-200 block">
                    PRIORITY
                  </label>
                  <select
                    value={newTask.priority}
                    onChange={(e) =>
                      setNewTask({ ...newTask, priority: e.target.value })
                    }
                    className="w-full bg-surface-sunken border-2 border-black p-2.5 text-base text-white focus:outline-none focus:border-accent cursor-pointer"
                  >
                    <option value="High">High Priority</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="font-sans font-semibold text-sm text-slate-200 block">
                    ASSIGNEE
                  </label>
                  <select
                    value={newTask.assignee}
                    onChange={(e) =>
                      setNewTask({ ...newTask, assignee: e.target.value })
                    }
                    className="w-full bg-surface-sunken border-2 border-black p-2.5 text-base text-white focus:outline-none focus:border-accent cursor-pointer"
                  >
                    {(currentSquad.members || []).map((m) => (
                      <option key={m.id} value={m.name}>
                        {m.name} ({m.role?.split(' ')[0] || 'Dev'})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-sans font-semibold text-sm text-slate-200 block">
                    DEADLINE
                  </label>
                  <input
                    type="date"
                    value={newTask.deadline}
                    onChange={(e) =>
                      setNewTask({ ...newTask, deadline: e.target.value })
                    }
                    className="w-full bg-surface-sunken border-2 border-black p-2.5 text-base text-white focus:outline-none focus:border-accent cursor-pointer"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="font-sans font-semibold text-sm text-slate-200 block">
                  TAGS (COMMA SEPARATED)
                </label>
                <input
                  type="text"
                  value={newTask.tags}
                  onChange={(e) => setNewTask({ ...newTask, tags: e.target.value })}
                  placeholder="SIH, Hardware, Backend"
                  className="w-full bg-surface-sunken border-2 border-black p-2.5 text-base text-white placeholder-slate-400 focus:outline-none focus:border-accent"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t-2 border-black">
                <Button
                  type="button"
                  variant="retro"
                  size="sm"
                  onClick={() => setIsAddModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  icon={<Plus className="w-3.5 h-3.5" />}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white"
                >
                  Create Task
                </Button>
              </div>
            </form>
          </Modal>
        )}
      </div>
    </div>
  );
}
