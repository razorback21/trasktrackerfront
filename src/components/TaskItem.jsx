import { useEffect } from "react";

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
  useEffect(() => {
    console.log("USER");
  });

  return (
    <tr key={task.id}>
      <td>
        {isEditing ? (
          <input
            value={editTitle}
            style={{ width: "90%" }}
            onChange={(e) => setEditTitle(e.target.value)}
            aria-label={`Edit title for ${task.title}`}
          />
        ) : (
          task.title
        )}
        <p>Assigned to: {task.user.name}</p>
      </td>
      <td className="actions">
        {isEditing ? (
          <>
            <button onClick={() => onUpdate(task.user.id)}>update</button>
            <button onClick={() => onCancel()}>cancel</button>
          </>
        ) : (
          <>
            <button onClick={() => onEdit(task.id, task.title)}>edit</button>
            <button onClick={() => onDelete(task.id)}>delete</button>
          </>
        )}
      </td>
    </tr>
  );
}
