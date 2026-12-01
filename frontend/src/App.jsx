
import { useState, useEffect } from "react";
import "./App.css";

function App() {

  // Store all tasks
  const [tasks, setTasks] = useState([]);
  useEffect(() => {
  fetch("http://localhost:8080/api/tasks")
    .then((response) => response.json())
    .then((data) => {
      setTasks(data);
    })
    .catch((error) => {
      console.error("Error fetching tasks:", error);
    });
}, []);

  // Store input values
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  // Track which task is being edited
  const [editingId, setEditingId] = useState(null);

  // Track the selected filter
  const [filter, setFilter] = useState("All");
const totalTasks = tasks.length;

const completedTasks = tasks.filter(
  (task) => task.completed
).length;

const pendingTasks = totalTasks - completedTasks;
  // Add or update a task
  
const handleSubmit = async (e) => {
  e.preventDefault();

  if (title.trim() === "") {
    alert("Please enter a task title");
    return;
  }

  // If editing, keep the existing local edit logic for now
  
if (editingId !== null) {
  const existingTask = tasks.find(
    (task) => task.id === editingId
  );

  const updatedTask = {
    title: title,
    description: description,
    completed: existingTask.completed
  };

  try {
    const response = await fetch(
      `http://localhost:8080/api/tasks/${editingId}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(updatedTask)
      }
    );

    if (!response.ok) {
      throw new Error("Failed to update task");
    }

    const savedTask = await response.json();

    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === editingId ? savedTask : task
      )
    );

    setEditingId(null);
    setTitle("");
    setDescription("");

    alert("Task updated successfully!");
  } catch (error) {
    console.error("Error updating task:", error);
    alert("Could not update task. Please check your backend.");
  }

  return;
}


  // Create a new task in the backend
  const newTask = {
    title: title,
    description: description,
    completed: false
  };

  try {
    const response = await fetch("http://localhost:8080/api/tasks", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(newTask)
    });

    if (!response.ok) {
      throw new Error("Failed to add task");
    }

    const savedTask = await response.json();

    // Add the saved task returned by Spring Boot to React state
    setTasks((currentTasks) => [...currentTasks, savedTask]);

    setTitle("");
    setDescription("");

    alert("Task added successfully!");
  } catch (error) {
    console.error("Error adding task:", error);
    alert("Could not save task. Please check your backend.");
  }
};

  // Edit a task
  const handleEdit = (task) => {
    setTitle(task.title);
    setDescription(task.description);
    setEditingId(task.id);
  };

  // Delete a task
  
const handleDelete = async (id) => {
  try {
    const response = await fetch(
      `http://localhost:8080/api/tasks/${id}`,
      {
        method: "DELETE"
      }
    );

    if (!response.ok) {
      throw new Error("Failed to delete task");
    }

    // Remove task from React state only after backend confirms success
    setTasks((currentTasks) =>
      currentTasks.filter((task) => task.id !== id)
    );

    alert("Task deleted successfully!");

  } catch (error) {
    console.error("Error deleting task:", error);
    alert("Could not delete task. Please try again.");
  }
};


  // Mark task as completed or pending
  const handleComplete = (id) => {
    setTasks(tasks.map((task) =>
      task.id === id
        ? { ...task, completed: !task.completed }
        : task
    ));
  };

  // Filter tasks
  const filteredTasks = tasks.filter((task) => {
    if (filter === "Completed") {
      return task.completed;
    }

    if (filter === "Pending") {
      return !task.completed;
    }

    return true;
  });

  return (
    <div className="app-container">

      <h1>My Task Manager</h1>
      <p>Organize your work and stay productive.</p>

<div className="stats-container">

  <div className="stat-card total">
    <h3>Total Tasks</h3>
    <h2>{totalTasks}</h2>
  </div>

  <div className="stat-card pending">
    <h3>Pending Tasks</h3>
    <h2>{pendingTasks}</h2>
  </div>

  <div className="stat-card completed-stat">
    <h3>Completed Tasks</h3>
    <h2>{completedTasks}</h2>
  </div>

</div>

      {/* Task Form */}
      
<form onSubmit={handleSubmit} className="task-form">

  <div className="form-heading">
    <h2>{editingId !== null ? "Edit Task" : "Create a New Task"}</h2>
    <p>
      {editingId !== null
        ? "Update your task details below."
        : "Add a task to keep track of your work."}
    </p>
  </div>

  <div className="form-group">
    <label htmlFor="task-title">Task Title *</label>
    <input
      id="task-title"
      type="text"
      placeholder="e.g. Complete React project"
      value={title}
      onChange={(e) => setTitle(e.target.value)}
      maxLength={100}
      required
    />
  </div>

  <div className="form-group">
    <label htmlFor="task-description">Description</label>
    <textarea
      id="task-description"
      placeholder="Add some details about this task..."
      value={description}
      onChange={(e) => setDescription(e.target.value)}
      rows="3"
      maxLength={500}
    />
  </div>

  <div className="form-actions">
    <button type="submit" className="primary-btn">
      {editingId !== null ? "Update Task" : "+ Add Task"}
    </button>

    {editingId !== null && (
      <button
        type="button"
        className="cancel-btn"
        onClick={() => {
          setEditingId(null);
          setTitle("");
          setDescription("");
        }}
      >
        Cancel
      </button>
    )}
  </div>

</form>


      {/* Task Filters */}
      <div className="filter-buttons">
  <button
    className={filter === "All" ? "active" : ""}
    onClick={() => setFilter("All")}
  >
    All
  </button>

  <button
    className={filter === "Pending" ? "active" : ""}
    onClick={() => setFilter("Pending")}
  >
    Pending
  </button>

  <button
    className={filter === "Completed" ? "active" : ""}
    onClick={() => setFilter("Completed")}
  >
    Completed
  </button>
</div>

      {/* Task List */}
      <div className="task-list">

        {filteredTasks.length === 0 ? (
  <div className="empty-state">
    <div className="empty-icon">✓</div>

    <h3>
      {tasks.length === 0
        ? "Your task list is empty"
        : "No matching tasks"}
    </h3>

    <p>
      {tasks.length === 0
        ? "Add your first task and start organizing your work."
        : `There are no ${filter.toLowerCase()} tasks right now.`}
    </p>
  </div>
) : (

          filteredTasks.map((task) => (

            <div className="task-card" key={task.id}>

              <input
                type="checkbox"
                checked={task.completed}
                onChange={() => handleComplete(task.id)}
              />

              
<div className="task-details">

  <div className="task-title-row">
    <h3 className={task.completed ? "completed" : ""}>
      {task.title}
    </h3>

    <span
      className={`status-badge ${
        task.completed ? "completed-badge" : "pending-badge"
      }`}
    >
      {task.completed ? "Completed" : "Pending"}
    </span>
  </div>

  <p>
    {task.description || "No description provided."}
  </p>

</div>


              <button onClick={() => handleEdit(task)}>
                Edit
              </button>

              <button onClick={() => handleDelete(task.id)}>
                Delete
              </button>

            </div>

          ))

        )}

      </div>

    </div>
  );
}

export default App;
