import prisma from '../config/db.js';
export const createTask = async (req, res) => {
    try {
        const { description, dueDate, contactId } = req.body;
        if (!description) {
            res.status(400).json({ error: 'Description is required' });
            return;
        }
        if (!req.user) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }
        let parsedContactId = undefined;
        if (contactId) {
            parsedContactId = parseInt(contactId);
            const contact = await prisma.contact.findFirst({
                where: {
                    id: parsedContactId,
                    userId: req.user.id,
                },
            });
            if (!contact) {
                res.status(404).json({ error: 'Contact not found' });
                return;
            }
        }
        const task = await prisma.task.create({
            data: {
                description,
                dueDate: dueDate ? new Date(dueDate) : null,
                contactId: parsedContactId,
                userId: req.user.id,
            },
            include: {
                contact: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
        });
        res.status(201).json({
            message: 'Task created successfully',
            task,
        });
    }
    catch (error) {
        console.error('Create task error:', error);
        res.status(500).json({ error: 'Something went wrong while creating the task' });
    }
};
export const getTasks = async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }
        const completed = req.query.completed !== undefined ? req.query.completed === 'true' : undefined;
        const contactId = req.query.contactId ? parseInt(req.query.contactId) : undefined;
        const tasks = await prisma.task.findMany({
            where: {
                userId: req.user.id,
                ...(completed !== undefined ? { completed } : {}),
                ...(contactId ? { contactId } : {}),
            },
            include: {
                contact: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
            orderBy: { dueDate: 'asc' },
        });
        res.json({ tasks });
    }
    catch (error) {
        console.error('Get tasks error:', error);
        res.status(500).json({ error: 'Something went wrong while fetching tasks' });
    }
};
export const updateTask = async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const { description, dueDate, completed, contactId } = req.body;
        if (isNaN(id)) {
            res.status(400).json({ error: 'Invalid task ID' });
            return;
        }
        if (!req.user) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }
        const task = await prisma.task.findFirst({
            where: {
                id,
                userId: req.user.id,
            },
        });
        if (!task) {
            res.status(404).json({ error: 'Task not found' });
            return;
        }
        let parsedContactId = undefined;
        if (contactId !== undefined) {
            if (contactId === null) {
                parsedContactId = null;
            }
            else {
                parsedContactId = parseInt(contactId);
                const contact = await prisma.contact.findFirst({
                    where: {
                        id: parsedContactId,
                        userId: req.user.id,
                    },
                });
                if (!contact) {
                    res.status(404).json({ error: 'Contact not found' });
                    return;
                }
            }
        }
        const updatedTask = await prisma.task.update({
            where: { id },
            data: {
                description: description !== undefined ? description : task.description,
                dueDate: dueDate !== undefined ? (dueDate ? new Date(dueDate) : null) : task.dueDate,
                completed: completed !== undefined ? completed : task.completed,
                contactId: parsedContactId !== undefined ? parsedContactId : task.contactId,
            },
            include: {
                contact: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
        });
        res.json({
            message: 'Task updated successfully',
            task: updatedTask,
        });
    }
    catch (error) {
        console.error('Update task error:', error);
        res.status(500).json({ error: 'Something went wrong while updating the task' });
    }
};
export const deleteTask = async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            res.status(400).json({ error: 'Invalid task ID' });
            return;
        }
        if (!req.user) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }
        const task = await prisma.task.findFirst({
            where: {
                id,
                userId: req.user.id,
            },
        });
        if (!task) {
            res.status(404).json({ error: 'Task not found' });
            return;
        }
        await prisma.task.delete({
            where: { id },
        });
        res.json({ message: 'Task deleted successfully' });
    }
    catch (error) {
        console.error('Delete task error:', error);
        res.status(500).json({ error: 'Something went wrong while deleting the task' });
    }
};
