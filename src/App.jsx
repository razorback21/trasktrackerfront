import { useEffect } from "react";
import "./App.css";
import TaskForm from "./components/TaskForm";

function App() {
  useEffect(() => {}, []);

  return (
    <>
      <div>
        <TaskForm />
      </div>
    </>
  );
}

export default App;
