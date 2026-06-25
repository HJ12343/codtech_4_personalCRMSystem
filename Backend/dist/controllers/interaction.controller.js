import prisma from '../config/db.js';
export const createInteraction = async (req, res) => {
    try {
        const { type, date, description, contactId } = req.body;
        if (!type || !description || !contactId) {
            res.status(400).json({ error: 'Type, description, and contactId are required' });
            return;
        }
        if (!req.user) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }
        const contact = await prisma.contact.findFirst({
            where: {
                id: contactId,
                userId: req.user.id,
            },
        });
        if (!contact) {
            res.status(404).json({ error: 'Contact not found' });
            return;
        }
        const interaction = await prisma.interaction.create({
            data: {
                type,
                date: date ? new Date(date) : new Date(),
                description,
                contactId,
                userId: req.user.id,
            },
        });
        res.status(201).json({
            message: 'Interaction logged successfully',
            interaction,
        });
    }
    catch (error) {
        console.error('Create interaction error:', error);
        res.status(500).json({ error: 'Something went wrong while creating the interaction' });
    }
};
export const getInteractions = async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }
        const contactId = req.query.contactId ? parseInt(req.query.contactId) : undefined;
        const interactions = await prisma.interaction.findMany({
            where: {
                userId: req.user.id,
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
            orderBy: { date: 'desc' },
        });
        res.json({ interactions });
    }
    catch (error) {
        console.error('Get interactions error:', error);
        res.status(500).json({ error: 'Something went wrong while fetching interactions' });
    }
};
export const deleteInteraction = async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            res.status(400).json({ error: 'Invalid interaction ID' });
            return;
        }
        if (!req.user) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }
        const interaction = await prisma.interaction.findFirst({
            where: {
                id,
                userId: req.user.id,
            },
        });
        if (!interaction) {
            res.status(404).json({ error: 'Interaction not found' });
            return;
        }
        await prisma.interaction.delete({
            where: { id },
        });
        res.json({ message: 'Interaction deleted successfully' });
    }
    catch (error) {
        console.error('Delete interaction error:', error);
        res.status(500).json({ error: 'Something went wrong while deleting the interaction' });
    }
};
