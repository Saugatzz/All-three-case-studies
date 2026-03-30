import { useMemo, useRef } from "react";
import { useDrag, useDrop } from "react-dnd";

const columns = [
  { id: "todo", title: "To Do", color: "bg-slate-400" },
  { id: "inprogress", title: "In Progress", color: "bg-amber-400" },
  { id: "done", title: "Done", color: "bg-emerald-400" },
];

const ItemTypes = { TASK: "TASK" };

const resolveAssignee = (task, membersById) => {
  const raw = task.assignee;
  if (!raw) return { name: "Unassigned", email: "" };
  if (typeof raw === "object") return { name: raw.name || "Unassigned", email: raw.email || "" };
  const member = membersById.get(raw);
  return { name: member?.name || "Unassigned", email: member?.email || "" };
};

const resolveCreator = (task, membersById) => {
  const raw = task.createdBy;
  if (!raw) return { name: "Unknown", email: "" };
  if (typeof raw === "object") return { name: raw.name || "Unknown", email: raw.email || "" };
  const member = membersById.get(raw);
  return { name: member?.name || "Unknown", email: member?.email || "" };
};

const priorityColor = (dueDate) => {
  if (!dueDate) return null;
  const diff = (new Date(dueDate) - new Date()) / (1000 * 60 * 60 * 24);
  if (diff < 0) return { bg: "bg-rose-50", text: "text-rose-600", label: "Overdue" };
  if (diff < 2) return { bg: "bg-amber-50", text: "text-amber-600", label: "Due soon" };
  return null;
};

const getInitials = (name) =>
  name ? name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) : "?";

const avatarColors = [
  "bg-indigo-100 text-indigo-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
  "bg-rose-100 text-rose-700",
  "bg-purple-100 text-purple-700",
];

const getAvatarColor = (name) => {
  if (!name) return avatarColors[0];
  const i = name.charCodeAt(0) % avatarColors.length;
  return avatarColors[i];
};

const ColumnDropZone = ({ id, title, color, count, onDropTask, children }) => {
  const [{ isOver, canDrop }, drop] = useDrop(
    () => ({
      accept: ItemTypes.TASK,
      drop: (item, monitor) => {
        if (monitor.didDrop()) return;
        if (item?.taskId && item?.status !== id) {
          onDropTask(item.taskId, id);
        }
      },
      collect: (monitor) => ({
        isOver: monitor.isOver({ shallow: true }),
        canDrop: monitor.canDrop(),
      }),
    }),
    [id, onDropTask]
  );

  const isActive = isOver && canDrop;

  return (
    <div
      ref={drop}
      style={{ transition: "background 0.2s ease" }}
      className={`flex flex-col rounded-xl min-h-96 ${
        isActive ? "bg-indigo-50 ring-2 ring-indigo-300" : "bg-slate-100"
      }`}
    >
      {/* column header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${color}`}></span>
          <h3 className="font-semibold text-slate-700 text-sm">{title}</h3>
        </div>
        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-200 px-1.5 text-xs font-medium text-slate-600">
          {count}
        </span>
      </div>

      <div className="flex-1 space-y-2 p-3">
        {children}
      </div>
    </div>
  );
};

const SortableTaskCard = ({ task, assigneeDisplay, creatorDisplay, onEdit, onDelete }) => {
  const dragRef = useRef(null);
  const [{ isDragging }, drag] = useDrag(
    () => ({
      type: ItemTypes.TASK,
      item: { taskId: task._id, status: task.status },
      collect: (monitor) => ({ isDragging: monitor.isDragging() }),
    }),
    [task._id, task.status]
  );
  drag(dragRef);

  const urgency = priorityColor(task.dueDate);

  return (
    <div
      ref={dragRef}
      style={{
        opacity: isDragging ? 0 : 1,
        transition: "opacity 0.15s ease, box-shadow 0.15s ease",
        cursor: "grab",
      }}
      className="rounded-lg border border-slate-200 bg-white p-3 hover:shadow-md hover:border-slate-300 transition-all group"
    >
      {/* urgency badge */}
      {urgency && (
        <span className={`mb-2 inline-block rounded-full px-2 py-0.5 text-xs font-medium ${urgency.bg} ${urgency.text}`}>
          {urgency.label}
        </span>
      )}

      <h4 className="mb-1 font-semibold text-slate-800 text-sm leading-snug">{task.title}</h4>

      {task.description && (
        <p className="mb-2 text-xs text-slate-500 line-clamp-2">{task.description}</p>
      )}

      {/* due date */}
      {task.dueDate && (
        <p className={`mb-3 text-xs ${urgency ? urgency.text : "text-slate-400"}`}>
          Due {new Date(task.dueDate).toLocaleDateString()}
        </p>
      )}

      {/* divider */}
      <div className="border-t border-slate-100 pt-2 mt-1">
        <div className="flex items-center justify-between">
          {/* assignee avatar */}
          <div className="flex items-center gap-1.5">
            <div className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium ${getAvatarColor(assigneeDisplay.name)}`}>
              {getInitials(assigneeDisplay.name)}
            </div>
            <span className="text-xs text-slate-500 max-w-24 truncate">{assigneeDisplay.name}</span>
          </div>

          {/* action buttons — visible on hover */}
          <div
            className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <button
              className="rounded px-2 py-1 text-xs text-slate-500 hover:bg-amber-50 hover:text-amber-600 transition-colors"
              onClick={() => onEdit(task)}
            >
              Edit
            </button>
            <button
              className="rounded px-2 py-1 text-xs text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-colors"
              onClick={() => onDelete(task._id)}
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const TaskBoard = ({ tasks, members, onMoveTask, onEditTask, onDeleteTask }) => {
  const membersById = useMemo(() => {
    const map = new Map();
    (members || []).forEach((m) => map.set(m._id, m));
    return map;
  }, [members]);

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {columns.map((column) => {
        const columnTasks = tasks.filter((task) => task.status === column.id);
        return (
          <ColumnDropZone
            key={column.id}
            id={column.id}
            title={column.title}
            color={column.color}
            count={columnTasks.length}
            onDropTask={onMoveTask}
          >
            {columnTasks.map((task) => (
              <SortableTaskCard
                key={task._id}
                task={task}
                assigneeDisplay={resolveAssignee(task, membersById)}
                creatorDisplay={resolveCreator(task, membersById)}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
              />
            ))}
            {columnTasks.length === 0 && (
              <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-xs text-slate-400">
                Drop tasks here
              </div>
            )}
          </ColumnDropZone>
        );
      })}
    </div>
  );
};

export default TaskBoard;