import { useEffect, useState, useCallback } from "react";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import api from "../api/client";
import Navbar from "../components/Navbar";
import TaskForm from "../components/TaskForm";
import TaskBoard from "../components/TaskBoard";

const DashboardPage = () => {
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectDescription, setNewProjectDescription] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [members, setMembers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [filters, setFilters] = useState({ status: "all", assignee: "all" });
  const [error, setError] = useState("");

const loadProjects = async () => {
  const { data } = await api.get("/api/projects");
  const sorted = [...data].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  setProjects(sorted);
  if (sorted.length > 0) setSelectedProjectId(sorted[0]._id);
};
useEffect(() => {
  loadProjects().catch((err) => setError(err.response?.data?.message || "Failed to load projects"));
}, []);

  const loadMembers = async (projectId) => {
    if (!projectId) return;
    const { data } = await api.get(`/api/projects/${projectId}/members`);
    setMembers(data);
  };

  const loadTasks = useCallback(async (projectId, activeFilters) => {
  if (!projectId) return;
  const currentFilters = activeFilters || filters;
  const { data } = await api.get("/api/tasks", {
    params: {
      projectId,
      ...(currentFilters.status !== "all" && { status: currentFilters.status }),
      ...(currentFilters.assignee !== "all" && { assignee: currentFilters.assignee }),
    },
  });
  setTasks(data);
}, [filters]);

useEffect(() => {
  if (!selectedProjectId) return;
  Promise.all([loadMembers(selectedProjectId), loadTasks(selectedProjectId)])
    .then(() => setError(""))
    .catch((err) => setError(err.response?.data?.message || "Failed to load board"));

  const interval = setInterval(() => {
    loadTasks(selectedProjectId).catch(() => null);
  }, 5000);
  return () => clearInterval(interval);
}, [selectedProjectId, loadTasks]);

  const createProject = async (event) => {
    event.preventDefault();
    if (!newProjectName.trim()) return;
    const { data } = await api.post("/api/projects", {
      name: newProjectName,
      description: newProjectDescription,
    });
    setProjects((prev) => [data, ...prev]);
    setSelectedProjectId(data._id);
    setNewProjectName("");
    setNewProjectDescription("");
  };

  const addMemberByEmail = async (event) => {
    event.preventDefault();
    if (!inviteEmail.trim() || !selectedProjectId) return;
    try {
      const { data } = await api.patch(`/api/projects/${selectedProjectId}/members`, { email: inviteEmail.trim() });
      setMembers(data);
      setInviteEmail("");
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add member");
    }
  };

  const handleTaskSubmit = async (form) => {
    const payload = {
      ...form,
      dueDate: form.dueDate || undefined,
      projectId: selectedProjectId,
    };
    if (selectedTask) {
      await api.put(`/api/tasks/${selectedTask._id}`, payload);
      setSelectedTask(null);
    } else {
      await api.post("/api/tasks", payload);
    }
    await loadTasks(selectedProjectId);
  };

 const moveTask = useCallback(async (taskId, status) => {
  // optimistically update UI immediately
  setTasks((prev) =>
    prev.map((t) => (t._id === taskId ? { ...t, status } : t))
  );
  try {
    await api.patch(`/api/tasks/${taskId}/status`, { status });
  } catch (err) {
    setError("Failed to move task");
    await loadTasks(selectedProjectId);
  }
}, [selectedProjectId]);

  const deleteTask = async (taskId) => {
    await api.delete(`/api/tasks/${taskId}`);
    await loadTasks(selectedProjectId);
  };

  const applyFilters = async (nextFilters) => {
    setFilters(nextFilters);
    await loadTasks(selectedProjectId, nextFilters);
  };

  return (
    <DndProvider backend={HTML5Backend}>
      <div>
        <Navbar />
        <main className="mx-auto max-w-7xl space-y-4 p-4">
          {error ? <p className="rounded bg-rose-100 px-3 py-2 text-sm text-rose-700">{error}</p> : null}

          <section className="rounded-lg bg-white p-4 shadow">
            <h2 className="mb-3 text-lg font-semibold">Project Management</h2>
            <form className="grid gap-3 md:grid-cols-3" onSubmit={createProject}>
              <input
                className="rounded border border-slate-300 px-3 py-2"
                placeholder="Project name"
                value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
              />
              <input
                className="rounded border border-slate-300 px-3 py-2"
                placeholder="Description"
                value={newProjectDescription}
                onChange={(e) => setNewProjectDescription(e.target.value)}
              />
              <button className="rounded bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700" type="submit">
                Create Project
              </button>
            </form>
            <div className="mt-3 flex max-w-sm flex-col gap-2">
              <label className="text-sm font-medium">Active Project:</label>
              <select
                className="mt-1 w-full rounded border border-slate-300 px-3 py-2 md:w-96"
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
              >
                <option value="">Select project</option>
                {projects.map((project) => (
                  <option key={project._id} value={project._id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </div>
          </section>

          {selectedProjectId ? (
            <>
              <section className="rounded-lg bg-white p-4 shadow">
                <h2 className="mb-3 text-lg font-semibold">Team Members</h2>
                <form className="grid gap-3 md:grid-cols-3" onSubmit={addMemberByEmail}>
                  <input
                    className="rounded border border-slate-300 px-3 py-2 md:col-span-2"
                    placeholder="Add member by email (they must be registered)"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                  />
                  <button className="rounded bg-slate-900 px-4 py-2 text-white hover:bg-slate-800" type="submit">
                    Add Member
                  </button>
                </form>
                <div className="mt-3 grid gap-2 md:grid-cols-2">
                  {members.map((m) => (
                    <div key={m._id} className="flex items-center justify-between rounded border border-slate-200 px-3 py-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{m.name}</p>
                        <p className="truncate text-xs text-slate-500">{m.email}</p>
                      </div>
                      <span className="rounded bg-slate-100 px-2 py-1 text-xs text-slate-700">{m.role}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-lg bg-white p-4 shadow">
                <h2 className="mb-3 text-lg font-semibold">Filters</h2>
                <div className="grid gap-3 md:grid-cols-2">
                  <select
                    className="rounded border border-slate-300 px-3 py-2"
                    value={filters.status}
                    onChange={(e) => applyFilters({ ...filters, status: e.target.value })}
                  >
                    <option value="all">All Statuses</option>
                    <option value="todo">To Do</option>
                    <option value="inprogress">In Progress</option>
                    <option value="done">Done</option>
                  </select>
                  <select
                    className="rounded border border-slate-300 px-3 py-2"
                    value={filters.assignee}
                    onChange={(e) => applyFilters({ ...filters, assignee: e.target.value })}
                  >
                    <option value="all">All Assignees</option>
                    {members.map((member) => (
                      <option key={member._id} value={member._id}>
                        {member.name}
                      </option>
                    ))}
                  </select>
                </div>
              </section>

              <TaskForm
                members={members}
                onSubmit={handleTaskSubmit}
                selectedTask={selectedTask}
                onCancelEdit={() => setSelectedTask(null)}
              />

              <TaskBoard
                tasks={tasks}
                members={members}
                onMoveTask={moveTask}
                onEditTask={setSelectedTask}
                onDeleteTask={deleteTask}
              />
            </>
          ) : (
            <p className="rounded bg-white p-4 shadow">Create a project to start managing tasks.</p>
          )}
        </main>
      </div>
    </DndProvider>
  );
};

export default DashboardPage;