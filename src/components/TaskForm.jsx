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
  const [isSubmitted, setIsSubmitted] = useState(false);
  const formData = useRef({
    user_id: 1,
    title: "",
  });

  useEffect(() => {
    fetchUsers().then((res) => setUsers(res));
  }, []);

  function handleOnChange(e) {
    formData.current = {
      ...formData.current,
      [e.target.name]: e.target.value,
    };
    console.log(formData);
  }

  function handleSubmit(e) {
    e.preventDefault();
    Axios.post(baseUrl + "api/tasks", formData.current, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }).then(() => {
      setIsSubmitted(true);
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
              name="title"
              className="form-input mt-10"
              placeholder="Enter task..."
              onChange={handleOnChange}
            />
          </div>
          <button className="btn-full primary mt-10" type="submit">
            Assign Task
          </button>
        </form>

        <br />
        <TaskList isSubmitted={isSubmitted} setIsSubmitted={setIsSubmitted} />
      </div>
    </>
  );
}
