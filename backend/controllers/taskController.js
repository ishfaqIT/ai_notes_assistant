const taskModel = require('../models/taskModel');

const getMyTasks = async (req, res) => {
  try {
    const tasks = await taskModel.getTasksByUser(req.user.id);
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createMyTask = async (req, res) => {
  const { topic, timeEstimate } = req.body;
  try {
    const taskId = await taskModel.createTask(req.user.id, topic, timeEstimate);
    res.status(201).json({ id: taskId, topic, timeEstimate, completed: false });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const toggleTaskStatus = async (req, res) => {
  const { completed } = req.body;
  try {
    const success = await taskModel.updateTaskStatus(req.params.id, req.user.id, completed);
    if (!success) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Task status updated', completed });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteMyTask = async (req, res) => {
  try {
    const success = await taskModel.deleteTask(req.params.id, req.user.id);
    if (!success) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Task removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getMyTasks,
  createMyTask,
  toggleTaskStatus,
  deleteMyTask
};
