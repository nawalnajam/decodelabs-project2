const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// ---------- MIDDLEWARE ----------
// Enable CORS (for development when frontend runs on different port)
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') {
        return res.sendStatus(204);
    }
    next();
});

// Parse JSON request bodies
app.use(express.json());

// Serve static frontend files from 'public' folder
// (Create a folder named 'public' and put your index.html there)
app.use(express.static(path.join(__dirname, 'public')));

// ---------- IN-MEMORY DATABASE ----------
let tasks = [];
let nextId = 1;

// ---------- API ENDPOINTS ----------

// GET /tasks – fetch all tasks
app.get('/tasks', (req, res) => {
    res.json({
        success: true,
        count: tasks.length,
        data: tasks
    });
});

// GET /tasks/:id – fetch single task
app.get('/tasks/:id', (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
        return res.status(400).json({
            success: false,
            error: 'Invalid ID format. ID must be a number.'
        });
    }

    const task = tasks.find(t => t.id === id);
    if (!task) {
        return res.status(404).json({
            success: false,
            error: `Task with ID ${id} not found.`
        });
    }

    res.json({ success: true, data: task });
});

// POST /tasks – create a new task
app.post('/tasks', (req, res) => {
    const { title, description, completed } = req.body;

    // Validation (Gatekeeper Rule)
    if (!title || typeof title !== 'string' || title.trim() === '') {
        return res.status(400).json({
            success: false,
            error: 'Title is required and must be a non-empty string.'
        });
    }

    if (description !== undefined && typeof description !== 'string') {
        return res.status(400).json({
            success: false,
            error: 'Description must be a string.'
        });
    }

    if (completed !== undefined && typeof completed !== 'boolean') {
        return res.status(400).json({
            success: false,
            error: 'Completed must be a boolean (true/false).'
        });
    }

    const newTask = {
        id: nextId++,
        title: title.trim(),
        description: description || '',
        completed: completed || false,
        createdAt: new Date().toISOString()
    };

    tasks.push(newTask);
    res.status(201).json({
        success: true,
        data: newTask
    });
});

// PUT /tasks/:id – update an existing task (bonus for full CRUD)
app.put('/tasks/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const { title, description, completed } = req.body;

    if (isNaN(id)) {
        return res.status(400).json({ success: false, error: 'Invalid ID.' });
    }

    const taskIndex = tasks.findIndex(t => t.id === id);
    if (taskIndex === -1) {
        return res.status(404).json({ success: false, error: 'Task not found.' });
    }

    // Partial update allowed
    if (title !== undefined) {
        if (typeof title !== 'string' || title.trim() === '') {
            return res.status(400).json({ success: false, error: 'Title must be a non-empty string.' });
        }
        tasks[taskIndex].title = title.trim();
    }
    if (description !== undefined) {
        if (typeof description !== 'string') {
            return res.status(400).json({ success: false, error: 'Description must be a string.' });
        }
        tasks[taskIndex].description = description;
    }
    if (completed !== undefined) {
        if (typeof completed !== 'boolean') {
            return res.status(400).json({ success: false, error: 'Completed must be a boolean.' });
        }
        tasks[taskIndex].completed = completed;
    }

    res.json({
        success: true,
        data: tasks[taskIndex]
    });
});

// DELETE /tasks/:id – remove a task
app.delete('/tasks/:id', (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
        return res.status(400).json({ success: false, error: 'Invalid ID.' });
    }

    const taskIndex = tasks.findIndex(t => t.id === id);
    if (taskIndex === -1) {
        return res.status(404).json({ success: false, error: 'Task not found.' });
    }

    tasks.splice(taskIndex, 1);
    res.status(204).send(); // No content
});

// ---------- CATCH-ALL FOR UNKNOWN ROUTES ----------
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: `Route ${req.method} ${req.url} not found.`
    });
});

// ---------- START SERVER ----------
app.listen(PORT, () => {
    console.log(`
    ✅ Server running at http://localhost:${PORT}
    📋 API Endpoints:
       GET    /tasks          - get all tasks
       GET    /tasks/:id      - get one task
       POST   /tasks          - create a task
       PUT    /tasks/:id      - update a task
       DELETE /tasks/:id      - delete a task
    🌐 Frontend: http://localhost:${PORT} (serving /public/index.html)
    `);
});