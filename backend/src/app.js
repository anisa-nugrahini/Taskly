import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import prisma from './lib/prisma.js';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.send('Taskly Backend is Running!');
});

app.get('/db-test', async (req, res) => {
    try {
        const totalTasks = await prisma.task.count();

        res.json({
            message: 'Database Taskly berhasil terhubung!',
            totalTasks: totalTasks
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Gagal terhubung ke database.'
        });
    }
});

app.get('/api/tasks', async (req, res) => {
    try {
        const tasks = await prisma.task.findMany({
            orderBy: {
                createdAt: 'desc'
            }
        });

        res.json(tasks);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Gagal mengambil data tugas.'
        });
    }
});

app.post('/api/tasks', async (req, res) => {
    try {
        const {
            title,
            description,
            category,
            priority,
            status,
            dueDate
        } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                message: 'Judul tugas wajib diisi.'
            });
        }

        const task = await prisma.task.create({
            data: {
                title: title.trim(),
                description: description || null,
                category: category || null,
                priority: priority || 'Medium',
                status: status || 'To Do',
                dueDate: dueDate ? new Date(dueDate) : null
            }
        });

        res.status(201).json(task);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Gagal menambahkan tugas.'
        });
    }
});

app.put('/api/tasks/:id', async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'ID tugas tidak valid.'
            });
        }

        const {
            title,
            description,
            category,
            priority,
            status,
            dueDate
        } = req.body;

        const task = await prisma.task.update({
            where: { id },
            data: {
                title,
                description,
                category,
                priority,
                status,
                dueDate: dueDate ? new Date(dueDate) : null
            }
        });

        res.json({
            message: 'Tugas berhasil diperbarui!',
            task
        });

    } catch (error) {
        console.error(error);

        if (error.code === 'P2025') {
            return res.status(404).json({
                message: 'Tugas tidak ditemukan.'
            });
        }

        res.status(500).json({
            message: 'Gagal memperbarui tugas.'
        });
    }
});

app.delete('/api/tasks/:id', async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'ID tugas tidak valid.'
            });
        }

        await prisma.task.delete({
            where: { id }
        });

        res.json({
            message: 'Tugas berhasil dihapus!'
        });

    } catch (error) {
        console.error(error);

        if (error.code === 'P2025') {
            return res.status(404).json({
                message: 'Tugas tidak ditemukan.'
            });
        }

        res.status(500).json({
            message: 'Gagal menghapus tugas.'
        });
    }
});


// ==============================
// NOTES API
// ==============================

// Mengambil semua catatan
app.get('/api/notes', async (req, res) => {
    try {
        const notes = await prisma.note.findMany({
            orderBy: {
                date: 'asc'
            }
        });

        res.json(notes);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Gagal mengambil data catatan.'
        });
    }
});

// Menambahkan catatan
app.post('/api/notes', async (req, res) => {
    try {
        const { text, date } = req.body;

        if (!text || !text.trim()) {
            return res.status(400).json({
                message: 'Isi catatan wajib diisi.'
            });
        }

        if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return res.status(400).json({
                message: 'Tanggal catatan tidak valid.'
            });
        }

        const note = await prisma.note.create({
            data: {
                text: text.trim(),
                date: new Date(`${date}T00:00:00.000Z`)
            }
        });

        res.status(201).json(note);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Gagal menambahkan catatan.'
        });
    }
});

// Mengedit catatan
app.put('/api/notes/:id', async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { text, date } = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'ID catatan tidak valid.'
            });
        }

        const data = {};

        if (text !== undefined) {
            if (!text.trim()) {
                return res.status(400).json({
                    message: 'Isi catatan wajib diisi.'
                });
            }

            data.text = text.trim();
        }

        if (date !== undefined) {
            if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
                return res.status(400).json({
                    message: 'Tanggal catatan tidak valid.'
                });
            }

            data.date = new Date(`${date}T00:00:00.000Z`);
        }

        if (Object.keys(data).length === 0) {
            return res.status(400).json({
                message: 'Tidak ada data yang diperbarui.'
            });
        }

        const note = await prisma.note.update({
            where: { id },
            data
        });

        res.json({
            message: 'Catatan berhasil diperbarui!',
            note
        });

    } catch (error) {
        console.error(error);

        if (error.code === 'P2025') {
            return res.status(404).json({
                message: 'Catatan tidak ditemukan.'
            });
        }

        res.status(500).json({
            message: 'Gagal memperbarui catatan.'
        });
    }
});

// Menghapus catatan
app.delete('/api/notes/:id', async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'ID catatan tidak valid.'
            });
        }

        await prisma.note.delete({
            where: { id }
        });

        res.json({
            message: 'Catatan berhasil dihapus!'
        });

    } catch (error) {
        console.error(error);

        if (error.code === 'P2025') {
            return res.status(404).json({
                message: 'Catatan tidak ditemukan.'
            });
        }

        res.status(500).json({
            message: 'Gagal menghapus catatan.'
        });
    }
});

app.listen(PORT, () => {
    console.group(`Server berjalan di http://localhost:${PORT}`);
});

