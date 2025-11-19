export default function TaskItem({
  task,
  isEditing,
  editTitle,
  setEditTitle,
  onEdit,
  onCancel,
  onUpdate,
  onDelete,
}) {
  return (
    <tr key={task.id}>
      <td>
        <div>
          {isEditing ? (
            <input
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              aria-label={`Edit title for ${task.title}`}
              autoFocus
            />
          ) : (
            <>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>
                {task.title}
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
