import { useState, useEffect } from "react";
import { baseUrl } from "../configs/api";
import Axios from "axios";

function TaskItem({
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
      </td>
      <td className="actions">
        {isEditing ? (
          <>
            <button onClick={() => onUpdate(task.id)}>update</button>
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

async function fetchTasks() {
  const result = await Axios.get(baseUrl + "api/tasks")
    .then((res) => {
      return res.data.data ?? [];
    })
    .catch((err) => {
      console.log(err);
    });
  return result;
}

export default function TaskList({ isSubmitted, setIsSubmitted }) {
  const [tasks, setTasks] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState({});

  useEffect(() => {
    fetchTasks().then((res) => {
      setTasks(res);
      // if parent signalled a submit, reset it after refreshing
      if (isSubmitted && typeof setIsSubmitted === "function") {
        setIsSubmitted(false);
      }
    });
    // re-run whenever `isSubmitted` changes so new tasks are fetched
  }, [isSubmitted, setIsSubmitted]);

  async function handleDelete(id) {
    try {
      // try delete on server, fallback to local-only update if it fails
      await Axios.delete(baseUrl + `api/tasks/${id}`);
    } catch (err) {
      console.warn("Delete request failed, updating locally", err);
    }
    setTasks((prev) => prev.filter((t) => t.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setEditTitle("");
    }
  }

  function handleEdit(id, title) {
    setEditingId(id);
    setEditTitle(title);
  }

  function handleCancel() {
    setEditingId(null);
    setEditTitle("");
  }

  async function handleUpdate(id) {
    try {
      const payload = { title: editTitle, user_id: id };

      await Axios.put(baseUrl + `api/tasks/${id}`, payload);

      // update local state
      setTasks((prev) =>
        prev.map((task) =>
          task.id === id ? { ...task, title: editTitle } : task
        )
      );
    } catch (err) {
      console.warn("Update request failed, updating locally", err);
      setTasks((prev) =>
        prev.map((task) =>
          task.id === id ? { ...task, title: editTitle } : task
        )
      );
    } finally {
      setEditingId(null);
      setEditTitle("");
    }
  }

  return (
    <>
      <div>
        <table id="tasks-table">
          <thead>
            <tr>
              <th>Task Title</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                isEditing={editingId === task.id}
                editTitle={editTitle}
                setEditTitle={setEditTitle}
                onEdit={handleEdit}
                onCancel={handleCancel}
                onUpdate={handleUpdate}
                onDelete={handleDelete}
              />
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
