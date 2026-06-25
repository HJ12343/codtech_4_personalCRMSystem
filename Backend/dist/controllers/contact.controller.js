import prisma from '../config/db.js';
export const createContact = async (req, res) => {
    try {
        const { name, email, phone, birthday, relationship, status, notes } = req.body;
        if (!name) {
            res.status(400).json({ error: 'Name is required' });
            return;
        }
        if (!req.user) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }
        const contact = await prisma.contact.create({
            data: {
                name,
                email,
                phone,
                birthday,
                relationship,
                status: status || 'Active',
                notes,
                userId: req.user.id,
            },
        });
        res.status(201).json({
            message: 'Contact created successfully',
            contact,
        });
    }
    catch (error) {
        console.error('Create contact error:', error);
        res.status(500).json({ error: 'Something went wrong while creating the contact' });
    }
};
export const getContacts = async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }
        const contacts = await prisma.contact.findMany({
            where: { userId: req.user.id },
            orderBy: { name: 'asc' },
        });
        res.json({ contacts });
    }
    catch (error) {
        console.error('Get contacts error:', error);
        res.status(500).json({ error: 'Something went wrong while fetching contacts' });
    }
};
export const getContactById = async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            res.status(400).json({ error: 'Invalid contact ID' });
            return;
        }
        if (!req.user) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }
        const contact = await prisma.contact.findFirst({
            where: {
                id,
                userId: req.user.id,
            },
            include: {
                interactions: {
                    orderBy: { date: 'desc' },
                },
                tasks: {
                    orderBy: { dueDate: 'asc' },
                },
            },
        });
        if (!contact) {
            res.status(404).json({ error: 'Contact not found' });
            return;
        }
        res.json({ contact });
    }
    catch (error) {
        console.error('Get contact by id error:', error);
        res.status(500).json({ error: 'Something went wrong while fetching the contact' });
    }
};
export const updateContact = async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const { name, email, phone, birthday, relationship, status, notes } = req.body;
        if (isNaN(id)) {
            res.status(400).json({ error: 'Invalid contact ID' });
            return;
        }
        if (!req.user) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }
        const contact = await prisma.contact.findFirst({
            where: {
                id,
                userId: req.user.id,
            },
        });
        if (!contact) {
            res.status(404).json({ error: 'Contact not found' });
            return;
        }
        const updatedContact = await prisma.contact.update({
            where: { id },
            data: {
                name: name !== undefined ? name : contact.name,
                email: email !== undefined ? email : contact.email,
                phone: phone !== undefined ? phone : contact.phone,
                birthday: birthday !== undefined ? birthday : contact.birthday,
                relationship: relationship !== undefined ? relationship : contact.relationship,
                status: status !== undefined ? status : contact.status,
                notes: notes !== undefined ? notes : contact.notes,
            },
        });
        res.json({
            message: 'Contact updated successfully',
            contact: updatedContact,
        });
    }
    catch (error) {
        console.error('Update contact error:', error);
        res.status(500).json({ error: 'Something went wrong while updating the contact' });
    }
};
export const deleteContact = async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            res.status(400).json({ error: 'Invalid contact ID' });
            return;
        }
        if (!req.user) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }
        const contact = await prisma.contact.findFirst({
            where: {
                id,
                userId: req.user.id,
            },
        });
        if (!contact) {
            res.status(404).json({ error: 'Contact not found' });
            return;
        }
        await prisma.contact.delete({
            where: { id },
        });
        res.json({ message: 'Contact deleted successfully' });
    }
    catch (error) {
        console.error('Delete contact error:', error);
        res.status(500).json({ error: 'Something went wrong while deleting the contact' });
    }
};
