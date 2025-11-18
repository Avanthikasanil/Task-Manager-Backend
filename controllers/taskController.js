const Task = require("../models/Task");

// Create a new task
exports.createTask = async (req, res) => {
  try {
    const task = await Task.create({
      title: req.body.title,
      description: req.body.description,
      user: req.user.id, // assign to logged-in user
    });

    res.json(task);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Failed to add task" });
  }
};

// Get tasks
exports.getTasks = async (req, res) => {
  try {
    let tasks;
    // Admin can see all tasks, regular users only their own
    if (req.user.role === "admin") {
      tasks = await Task.find().populate("user", "name email");
    } else {
      tasks = await Task.find({ user: req.user.id }).populate("user", "name email");
    }

    res.json(tasks);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Failed to fetch tasks" });
  }
};



exports.updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    if (task.user.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(401).json({ message: "Not authorized" });
    }

    task.title = req.body.title || task.title;
    task.description = req.body.description || task.description;

    const updatedTask = await task.save();
    res.json(updatedTask);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to update task" });
  }
};



exports.deleteTask = async (req, res) => {
  try {
    // Find and delete in one step
    const task = await Task.findById(req.params.id);

    if (!task) return res.status(404).json({ message: "Task not found" });

    // Only owner or admin can delete
    if (task.user.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(401).json({ message: "Not authorized" });
    }

    // Use findByIdAndDelete instead of task.remove()
    await Task.findByIdAndDelete(req.params.id);

    res.json({ message: "Task deleted successfully" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to delete task" });
  }
};
