import { useState, useEffect, useRef } from "react";
import TaskList from "../components/TaskList";
import { baseUrl } from "../configs/api";
import Axios from "axios";

async function fetchUsers() {
  const result = await Axios.get(baseUrl + "api/users")
    .then((res) => {
      return res.data.data ?? [];
    })
    .catch((err) => {
      console.log(err);
    });
  return result;
}

export default function TaskForm() {
  const [users, setUsers] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionMessage, setSubmissionMessage] = useState("");
  const [refresh, setRefresh] = useState({});

  const listRef = useRef(null);
  const inputRef = useRef(null);
  const formData = useRef({
    user_id: 1,
    title: "",
  });

  useEffect(() => {
    fetchUsers().then((res) => setUsers(res));
    inputRef.current.focus();
  }, []);

  function handleOnChange(e) {
    formData.current = {
      ...formData.current,
      [e.target.name]: e.target.value,
    };
  }

  function handleSubmit(e) {
    e.preventDefault();

    // optimistic status
    setIsSubmitting(true);
    setSubmissionMessage("creating task");

    // create a temporary optimistic task and show it in the list
    const tempId = `temp-${Date.now()}`;
    const tempTask = {
      id: tempId,
      title: formData.current.title,
      user_id: formData.current.user_id,
      user: users.find(
        (u) => String(u.id) === String(formData.current.user_id)
      ) || { id: formData.current.user_id, name: "(assigning...)" },
    };

    try {
      // add optimistic task synchronously so it appears immediately
      listRef.current?.addOptimisticTask(tempTask);
    } catch (err) {
      console.warn("Could not add optimistic task", err);
    }

    Axios.post(baseUrl + "api/tasks", formData.current, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    })
      .then((res) => {
        // server created task; replace optimistic entry with real one
        const created = (res.data && (res.data.data ?? res.data)) || null;
        if (created) {
          // commit into the base state so optimistic overlay disappears
          listRef.current?.commitTask(tempId, created);
        } else {
          // if API doesn't return created object, trigger a full refresh
          listRef.current?.refresh();
        }
        setSubmissionMessage("task created");
        // clear title input and formData
        if (inputRef.current) inputRef.current.value = "";
        formData.current.title = "";
      })
      .catch((err) => {
        // on failure remove optimistic task and show error
        listRef.current?.refresh();
        setSubmissionMessage("create failed");
        console.error(err);
      })
      .finally(() => {
        setIsSubmitting(false);
        setTimeout(() => setSubmissionMessage(""), 1200);
        setRefresh({});
      });
  }

  return (
    <>
      <div className="container">
        <form className="task-form" onSubmit={handleSubmit}>
          <div>
            <select id="users-drop" name="user_id" onChange={handleOnChange}>
              {users.map((user) => {
                return (
                  <option key={user.id} value={user.id}>
                    {user.name}
                  </option>
                );
              })}
            </select>
          </div>
          <div>
            <input
              ref={inputRef}
              name="title"
              className="form-input mt-10"
              placeholder="Enter task..."
              onChange={handleOnChange}
            />
          </div>
          <button
            className="btn-full primary mt-10"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "creating task..." : "Assign Task"}
          </button>
          <div aria-live="polite" style={{ marginTop: 8, minHeight: 18 }}>
            {submissionMessage && <small>{submissionMessage}</small>}
          </div>
        </form>

        <br />
        <TaskList refresh={refresh} />
      </div>
    </>
  );
}
