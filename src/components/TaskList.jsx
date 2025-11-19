import {
  useState,
  useEffect,
  useImperativeHandle,
  forwardRef,
  useOptimistic,
  startTransition,
} from "react";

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

const TaskList = forwardRef(function TaskList(_props, ref) {
  const [tasks, setTasks] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState({});
  const [filter, setFilter] = useState("");
  const [pagination, setPagination] = useState([]);
  const [apiUrl, setApiUrl] = useState(baseUrl + `api/tasks?page=1`);

  // useOptimistic provides an optimistic view while an action is pending
  const [optimisticTasks, addOptimistic] = useOptimistic(
    tasks,
    (state, newTask) => [newTask, ...state]
  );

  // expose imperative handlers for optimistic updates
  useImperativeHandle(ref, () => ({
    // add optimistic value (shown immediately)
    addOptimisticTask(task) {
      addOptimistic(task);
    },

    commitTask(tempId, realTask) {
      startTransition(() => {
        setTasks((prev) => [realTask, ...prev.filter((t) => t.id !== tempId)]);
      });
    },

    refresh() {
      fetchTasks().then((res) => setTasks(res ?? []));
    },
  }));

  useEffect(() => {
    fetchTasks(apiUrl).then((res) => {
      setTasks(res.data ?? []);
      setPagination(res.meta);
      console.log(res.meta);
    });
  }, [apiUrl]);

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

  const filteredTasks = () => {
    return optimisticTasks.filter((task) => {
      const title = (task && task.title) || "";
      return title.toLowerCase().includes(filter.toLowerCase());
    });
  };

  function handlePagination(link) {
    setApiUrl(link.url);
  }

  return (
    <>
      <div>
        <div>Filter</div>
        <input onChange={(e) => setFilter(e.target.value)} />
      </div>
      <div className="mt-10">
        {pagination.links?.map((link, index) => {
          return (
            link.url && (
              <button
                className={`btn-pagi ${link.active ? "active" : ""}`}
                onClick={() => handlePagination(link)}
              >
                {he.decode(link.label)}
              </button>
            )
          );
        })}
      </div>
      <div className="mt-10">
        <table id="tasks-table">
          <thead>
            <tr>
              <th>Task Title</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredTasks().map((task) => (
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
});

export default TaskList;
