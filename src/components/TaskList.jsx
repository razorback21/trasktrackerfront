import { useState, useEffect } from "react";

import { baseUrl } from "../configs/api";
import Axios from "axios";
import TaskItem from "./TaskItem";
import he from "he";
async function fetchTasks(apiUrl) {
  const result = await Axios.get(apiUrl)
    .then((res) => {
      return res.data ?? [];
    })
    .catch((err) => {
      console.log(err);
    });
  return result;
}

function TaskList({ refresh }) {
  const [tasks, setTasks] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState({});
  const [status, setStatus] = useState("new");
  const [filter, setFilter] = useState("");
  const [pagination, setPagination] = useState([]);
  const [apiUrl, setApiUrl] = useState(baseUrl + `api/tasks?page=1`);
  const [reloadTask, setReloadTask] = useState({});

  useEffect(() => {
    fetchTasks(apiUrl).then((res) => {
      setTasks(res.data ?? []);
      setPagination(res.meta);
    });
  }, [apiUrl, refresh]);

  async function handleDelete(id) {
    try {
      // try delete on server, fallback to local only update if it fails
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

  async function handleUpdate(id, user_id) {
    try {
      const payload = {
        title: editTitle,
        status,
        user_id: user_id,
        id: id,
      };

      await Axios.put(baseUrl + `api/tasks/${id}`, payload);

      // update local state
      setTasks((prev) =>
        prev.map((task) =>
          task.id === id ? { ...task, title: editTitle, status: status } : task
        )
      );
      setReloadTask("");
    } catch (err) {
      console.warn("Update request failed, updating locally", err);
      setTasks((prev) =>
        prev.map((task) =>
          task.id === id ? { ...task, title: editTitle, status: status } : task
        )
      );
    } finally {
      setEditingId(null);
      setEditTitle("");
    }
  }

  const filteredTasks = () => {
    return tasks.filter((task) =>
      task.title.toLowerCase().includes(filter.toLowerCase())
    );
  };

  function handlePagination(link) {
    setApiUrl(link.url);
  }

  return (
    <>
      <div className="filter-section">
        <label htmlFor="filter-input" className="filter-label">
          Search Tasks
        </label>
        <input
          id="filter-input"
          className="filter-input"
          placeholder="Search tasks by title..."
          onChange={(e) => setFilter(e.target.value)}
        />
      </div>

      <div className="pagination-container">
        {pagination.links?.map((link, index) => {
          return (
            link.url && (
              <button
                key={index}
                className={`btn-pagi ${link.active ? "active" : ""}`}
                onClick={() => handlePagination(link)}
              >
                {he.decode(link.label)}
              </button>
            )
          );
        })}
      </div>

      <div style={{ marginTop: 24 }}>
        <table id="tasks-table">
          <thead>
            <tr>
              <th style={{ width: "500px" }}>Task Details</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredTasks().length > 0 ? (
              filteredTasks().map((task) => (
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
                  setStatus={setStatus}
                />
              ))
            ) : (
              <tr>
                <td
                  colSpan="2"
                  style={{
                    textAlign: "center",
                    padding: "48px 16px",
                    color: "var(--color-text-tertiary)",
                  }}
                >
                  No tasks found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default TaskList;
