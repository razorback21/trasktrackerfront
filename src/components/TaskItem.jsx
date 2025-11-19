const statuses = [
  { value: "new", label: "New" },
  { value: "on_progress", label: "On progress" },
  { value: "completed", label: "Completed" },
];

export default function TaskItem({
  task,
  isEditing,
  editTitle,
  setEditTitle,
  onEdit,
  onCancel,
  onUpdate,
  onDelete,
  setStatus,
}) {
  return (
    <tr key={task.id}>
      <td>
        <div>
          {isEditing ? (
            <>
              <input
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                autoFocus
                style={{ width: "94.5%", marginBottom: "10px" }}
              />
              <select onChange={(e) => setStatus(e.target.value)}>
                {statuses.map((stat) => {
                  return (
                    <option
                      selected={task.status === stat.value}
                      value={stat.value}
                    >
                      {stat.label}
                    </option>
                  );
                })}
              </select>
            </>
          ) : (
            <>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>
                {task.title} -{" "}
                <span class={`status ${task.status}`}>
                  {task.status.replace("_", " ")}
                </span>
              </div>
              <p>
                Assigned to: <strong>{task.user.name}</strong>
              </p>
            </>
          )}
        </div>
      </td>
      <td className="actions">
        {isEditing ? (
          <>
            <button
              onClick={() => onUpdate(task.id, task.user.id)}
              style={{
                backgroundColor: "var(--color-success)",
                color: "#ffffff",
              }}
            >
              Save
            </button>
            <button
              onClick={() => onCancel()}
              style={{
                backgroundColor: "var(--color-border)",
              }}
            >
              Cancel
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => onEdit(task.id, task.title)}
              style={{
                backgroundColor: "var(--color-primary-light)",
                color: "#ffffff",
              }}
            >
              Edit
            </button>
            <button
              onClick={() => onDelete(task.id)}
              style={{
                backgroundColor: "var(--color-danger)",
                color: "#ffffff",
              }}
            >
              Delete
            </button>
          </>
        )}
      </td>
    </tr>
  );
}
