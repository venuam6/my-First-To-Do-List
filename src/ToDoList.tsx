import { useState, useRef, useEffect } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";


type Status = "To-Do" | "inprogress" | "completed";

type Task = {
  id: string;
  text: string;
  status: Status;
  startDate?: string;
  endDate?: string;
};

export function ToDoList() {
  const [tasks, setTasks] = useState<Task[]>([
    { id: "1", text: "Wake up early", status: "To-Do" },
    { id: "2", text: "Eat breakfast", status: "To-Do" },
    { id: "3", text: "Take a shower", status: "To-Do" },
    { id: "4", text: "Walk the dog", status: "To-Do" },
  ]);

  const [newTask, setNewTask] = useState("");
  const [draggedTask, setDraggedTask] = useState<Task | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [modalTask, setModalTask] = useState<Task | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<Task | null>(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [snackbar, setSnackbar] = useState<{show: boolean, message: string, action?: () => void}>({show: false, message: ""});
  const [modalMode, setModalMode] = useState<"task" | "date">("task");
const modalInputRef = useRef<HTMLInputElement | null>(null);


  /* -------------------- handlers -------------------- */

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    setNewTask(e.target.value);
  }
  useEffect(() => {
  if (showModal && modalInputRef.current) {
    modalInputRef.current.focus();
  }
}, [showModal, modalMode]);


  function addTask() {
  // ❌ Empty input case
  if (newTask.trim() === "") {
    toast.error("Enter valid task");

    setModalMode("task");   // modal will show task input
    setShowModal(true);
    return;
  }

  // ✅ Valid input case
  const taskObj: Task = {
    id: Date.now().toString(),
    text: newTask,
    status: "To-Do",
  };

  setTasks((prev) => [taskObj, ...prev]);

  toast.success("Task added");

  setModalTask(taskObj);
  setModalMode("date");   // modal will show date inputs
  setShowModal(true);

  setNewTask("");
}


  function saveTaskWithDates() {
    if (modalTask) {
      const updatedTask = {
        ...modalTask,
        startDate: startDate || undefined,
        endDate: endDate || undefined
      };
      
      setTasks((prev) => prev.map(task => 
        task === modalTask ? updatedTask : task
      ));
      
      toast.success("Task saved successfully!");
    }
    
    setShowModal(false);
    setStartDate("");
    setEndDate("");
    setModalTask(null);
  }

  function addTaskFromModal() {
  if (newTask.trim() === "") {
    toast.error("Enter valid task");
    return;
  }

  const taskObj: Task = {
    id: Date.now().toString(),
    text: newTask,
    status: "To-Do",
  };

  setTasks((prev) => [taskObj, ...prev]);

  toast.success("Task added");

  setModalTask(taskObj);
  setModalMode("date"); // switch modal to date mode
}



  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      addTask();
    }
  }

  function deleteTask(taskToDelete: Task) {
    const currentTasks = [...tasks];
    setTasks((prev) => prev.filter((task) => task.id !== taskToDelete.id));
    setDeleteConfirm(null);
    
    setSnackbar({
      show: true, 
      message: "Task deleted",
      action: () => {
        setTasks(currentTasks);
        setSnackbar({show: false, message: ""});
      }
    });
    
    setTimeout(() => {
      setSnackbar({show: false, message: ""});
    }, 5000);
  }

  function confirmDelete(task: Task) {
    setDeleteConfirm(task);
  }

  function changeStatus(taskToUpdate: Task, status: Status) {
    const oldStatus = taskToUpdate.status;
    
    setTasks((prev) =>
      prev.map((task) => (task.id === taskToUpdate.id ? { ...task, status } : task)),
    );
    
    setSnackbar({
      show: true, 
      message: `Moved to ${status}`,
      action: () => {
        setTasks((prev) =>
          prev.map((task) => 
            task.id === taskToUpdate.id ? { ...task, status: oldStatus } : task
          )
        );
        setSnackbar({show: false, message: ""});
      }
    });
    
    setTimeout(() => {
      setSnackbar({show: false, message: ""});
    }, 5000);
  }

  function handleDragStart(task: Task) {
    setDraggedTask(task);
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
  }

  function handleDrop(e: React.DragEvent, newStatus: Status) {
    e.preventDefault();
    if (draggedTask) {
      changeStatus(draggedTask, newStatus);
      setDraggedTask(null);
    }
  }

  function openModal(task: Task) {
    setSelectedTask(task);
    setIsModalOpen(true);
  }

  function closeModal() {
    setIsModalOpen(false);
    setSelectedTask(null);
  }

  /* -------------------- filtered lists -------------------- */

  const taskList = tasks.filter((t) => t.status === "To-Do");
  const inProgressList = tasks.filter((t) => t.status === "inprogress");
  const completedList = tasks.filter((t) => t.status === "completed");

  /* -------------------- UI -------------------- */

  return (
    <div className="To-Do-List">
      <ToastContainer position="top-center" autoClose={1000} />

      <h1>To-Do-List</h1>

      <div>
        <input
          type="text"
          placeholder="Enter a task..."
          value={newTask}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
        />

        <button className="add-button" onClick={addTask}>
          Add
        </button>
      </div>

      <div className="container">
        {/* TASKS */}
        <div
          className="boxtasks"
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, "To-Do")}
        >
          <h2>To-DO</h2>
          <ol>
            {taskList.map((task, index) => (
              <li
                key={index}
                draggable
                onDragStart={() => handleDragStart(task)}
              >
                <span
                  className="text clickable"
                  onClick={() => openModal(task)}
                >
                  {task.text}
                </span>

                <div>
                  <button
                    className="delete-button"
                    onClick={() => confirmDelete(task)}
                  >
                    Delete
                  </button>

                  <select
                    value={task.status}
                    onChange={(e) =>
                      changeStatus(task, e.target.value as Status)
                    }
                    className="status-dropdown"
                  >
                    <option value="To-Do">To-Do</option>
                    <option value="inprogress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* IN PROGRESS */}
        <div
          className="boxprocess"
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, "inprogress")}
        >
          <h2>In Progress</h2>
          <ol>
            {inProgressList.map((task, index) => (
              <li
                key={index}
                draggable
                onDragStart={() => handleDragStart(task)}
              >
                <span
                  className="text clickable"
                  onClick={() => openModal(task)}
                >
                  {task.text}
                </span>

                <div>
                  <button
                    className="delete-button"
                    onClick={() => confirmDelete(task)}
                  >
                    Delete
                  </button>

                  <select
                    value={task.status}
                    onChange={(e) =>
                      changeStatus(task, e.target.value as Status)
                    }
                    className="status-dropdown"
                  >
                    <option value="To-Do">To-Do</option>
                    <option value="inprogress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* COMPLETED */}
        <div
          className="boxcompleted"
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, "completed")}
        >
          <h2>Completed</h2>
          <ol>
            {completedList.map((task, index) => (
              <li
                key={index}
                draggable
                onDragStart={() => handleDragStart(task)}
              >
                <span
                  className="text clickable"
                  onClick={() => openModal(task)}
                >
                  {task.text}
                </span>

                <div>
                  <button
                    className="delete-button"
                    onClick={() => confirmDelete(task)}
                  >
                    Delete
                  </button>

                  <select
                    value={task.status}
                    onChange={(e) =>
                      changeStatus(task, e.target.value as Status)
                    }
                    className="status-dropdown"
                  >
                    <option value="To-Do">To-Do</option>
                    <option value="inprogress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {deleteConfirm && (
        <div className="modal-overlay">
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Delete Task</h3>
            <p>Are you sure you want to delete </p>
            <p>"{deleteConfirm.text}"?</p>
            <div>
              <button
                className="cancle-button"
                onClick={() => deleteTask(deleteConfirm)}
              >
                Yes
              </button>
              <button
                className="delete-button"
                onClick={() => setDeleteConfirm(null)}
              >
                No
              </button>
            </div>
          </div>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay">
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            {/* 🟦 TASK INPUT MODE */}
            {modalMode === "task" && (
              <>
                <h2>Add Task</h2>

                <input
                  className="modal-input"
                  ref={modalInputRef}
                  type="text"
                  placeholder="Enter task..."
                  value={newTask}
                  onChange={(e) => setNewTask(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addTaskFromModal()}
                />

                <button className="cancle-button" onClick={addTaskFromModal}>
                  Add Task
                </button>
                <button
                  className="delete-button"
                  onClick={() => {
                    setShowModal(false);
                    setNewTask("");
                  }}
                >
                  Exit
                </button>
              </>
            )}

            {/* 🟩 DATE INPUT MODE */}
            {modalMode === "date" && modalTask && (
              <>
                <h2>Set Task Dates</h2>
                <p>
                  <strong>Task:</strong>
                  {modalTask.text}
                </p>

                <input
                  ref={modalInputRef}
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />

                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
                <button className="cancle-button" onClick={saveTaskWithDates}>
                  Save
                </button>

                <button
                  className="delete-button"
                  onClick={() => {
                    setShowModal(false);
                    setNewTask("");
                  }}
                >
                  Skip
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {isModalOpen && selectedTask && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Task Details</h3>
            <p>
              <strong>Task:</strong> {selectedTask.text}
            </p>
            <p>
              <strong>Status:</strong> {selectedTask.status}
            </p>
            {selectedTask.startDate && (
              <p>
                <strong>Start Date:</strong> {selectedTask.startDate}
              </p>
            )}
            {selectedTask.endDate && (
              <p>
                <strong>End Date:</strong> {selectedTask.endDate}
              </p>
            )}
            <button className="delete-button" onClick={closeModal}>
              Close
            </button>
          </div>
        </div>
      )}

      {snackbar.show && (
        <div className="snackbar">
          <span>{snackbar.message}</span>
          {snackbar.action && (
            <button className="undo-button" onClick={snackbar.action}>
              UNDO
            </button>
          )}
        </div>
      )}
    </div>
  );
}
