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

    setIsSubmitting(true);
    setSubmissionMessage("creating task");

    Axios.post(baseUrl + "api/tasks", formData.current, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    })
      .then(() => {
        setSubmissionMessage("task created");
        // clear title input formData the focus
        if (inputRef.current) {
          inputRef.current.value = "";
          inputRef.current.focus();
        }
        formData.current.title = "";
      })
      .catch((err) => {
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
          <div className="form-group">
            <label htmlFor="users-drop" className="form-label">
              Assign to User
            </label>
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

          <div className="form-group">
            <label htmlFor="task-input" className="form-label">
              Task Description
            </label>
            <input
              id="task-input"
              ref={inputRef}
              name="title"
              className="form-input"
              placeholder="Enter task description..."
              onChange={handleOnChange}
            />
          </div>

          <button
            className="btn-full primary"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Creating task..." : "Create Task"}
          </button>

          {submissionMessage && (
            <div style={{ marginTop: 16, minHeight: 24 }}>
              <div
                className={`submission-message ${
                  submissionMessage.includes("failed") ? "error" : ""
                }`}
              >
                {submissionMessage}
              </div>
            </div>
          )}
        </form>

        <div style={{ marginTop: 40 }}>
          <TaskList refresh={refresh} />
        </div>
      </div>
    </>
  );
}
