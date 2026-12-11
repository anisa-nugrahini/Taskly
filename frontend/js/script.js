const API_URL = 'http://localhost:3000/api/tasks';
const NOTES_API_URL = 'http://localhost:3000/api/notes';

const $ = id => document.getElementById(id);

let allTasks = [];
let editingTaskId = null;
let editingNoteId = null;
let notes = [];

// ===== Tanggal =====
function dateKey(date) {
    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, '0'),
        String(date.getDate()).padStart(2, '0')
    ].join('-');
}

// Mengubah dueDate dari backend menjadi YYYY-MM-DD sesuai waktu lokal
function taskDateKey(value) {
    if (!value) return '';
    return String(value).length === 10 ? value : dateKey(new Date(value));
}

function formatDate(key, options) {
    return new Date(`${key}T00:00:00`).toLocaleDateString('id-ID', options);
}

let selectedDate = dateKey(new Date());
let shownMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

function escapeHTML(value) {
    const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return String(value).replace(/[&<>"']/g, character => entities[character]);
}

// ===== Data tugas =====
async function loadTasks() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Gagal mengambil data tugas.');

        allTasks = await response.json();
        renderAll();
    } catch (error) {
        console.error('Error:', error);
        const message = '<p class="empty-message">Tidak dapat mengambil data tugas. Pastikan backend berjalan.</p>';
        $('taskList').innerHTML = message;
        $('nearestList').innerHTML = message;
        renderCalendar();
    }
}

function renderAll() {
    renderDashboard();
    applyTaskFilters();
    renderCalendar();
}

// Nilai di database tetap bahasa Inggris, hanya tampilannya yang diterjemahkan
const LABEL = {
    'To Do': 'Belum Dikerjakan', 'In Progress': 'Sedang Dikerjakan', 'Completed': 'Selesai',
    'Low': 'Rendah', 'Medium': 'Sedang', 'High': 'Tinggi'
};

function renderTaskList(element, tasks, emptyText) {
    if (tasks.length === 0) {
        element.innerHTML = `<p class="empty-message">${emptyText}</p>`;
        return;
    }

    element.innerHTML = tasks.map(task => {
        const key = taskDateKey(task.dueDate);

        // Tanda hanya untuk tugas yang belum selesai
        const today = dateKey(new Date());
        let badge = '';
        if (key && task.status !== 'Completed') {
            if (key < today) badge = '<span class="due-badge late">Terlambat</span>';
            else if (key === today) badge = '<span class="due-badge today-due">Hari ini</span>';
        }

        return `
            <div class="task-item">
                <div class="task-info">
                    <h3>${escapeHTML(task.title)}</h3>
                    <p>${escapeHTML(task.category || 'Tanpa kategori')} · ${key ? formatDate(key) : 'Tidak ada tenggat'}</p>
                    <div class="task-tags">
                        ${badge}
                        <span class="priority">${escapeHTML(LABEL[task.priority] || task.priority)}</span>
                        <span class="status ${task.status === 'In Progress' ? 'doing' : ''}">${escapeHTML(LABEL[task.status] || task.status)}</span>
                    </div>
                </div>
                <div class="task-details">
                    <button type="button" class="edit-task-btn" data-task-id="${task.id}">Ubah</button>
                    <button type="button" class="delete-task-btn" data-task-id="${task.id}">Hapus</button>
                </div>
            </div>`;
    }).join('');
}

// ===== Dashboard =====
function renderDashboard() {
    const count = status => allTasks.filter(task => task.status === status).length;
    const total = allTasks.length;
    const completed = count('Completed');
    const percent = total ? Math.round(completed / total * 100) : 0;

    $('totalTasks').textContent = total;
    $('completedTasks').textContent = completed;
    $('progressTasks').textContent = count('In Progress');
    $('todoTasks').textContent = count('To Do');

    $('progressPercent').textContent = `${percent}%`;
    $('progressFill').style.width = `${percent}%`;
    $('progressText').textContent = `${completed} dari ${total} tugas selesai`;

    const hour = new Date().getHours();
    const greeting = hour < 11 ? 'Selamat pagi!' : hour < 15 ? 'Selamat siang!' : hour < 18 ? 'Selamat sore!' : 'Selamat malam!';
    $('greetingText').textContent = greeting;
    $('todayText').textContent = formatDate(dateKey(new Date()), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

    // Tugas yang lewat tenggat ikut tampil paling atas
    const nearest = allTasks
        .filter(task => task.status !== 'Completed' && task.dueDate)
        .sort((a, b) => taskDateKey(a.dueDate).localeCompare(taskDateKey(b.dueDate)))
        .slice(0, 5);

    $('nearestInfo').textContent = nearest.length
        ? `${nearest.length} tugas belum selesai dengan tenggat paling dekat.`
        : '';

    renderTaskList($('nearestList'), nearest, 'Tidak ada tugas dengan tenggat yang belum selesai.');
}

// ===== Search dan Filter =====
function applyTaskFilters() {
    const search = $('searchTask').value.trim().toLowerCase();
    const status = $('filterStatus').value;
    const priority = $('filterPriority').value;

    const filtered = allTasks.filter(task =>
        task.title.toLowerCase().includes(search) &&
        (status === 'All' || task.status === status) &&
        (priority === 'All' || task.priority === priority)
    );

    // Urutkan berdasarkan tenggat; tugas tanpa tenggat selalu di bawah
    const direction = $('sortDate').value === 'asc' ? 1 : -1;
    filtered.sort((a, b) => {
        if (!a.dueDate || !b.dueDate) return Boolean(b.dueDate) - Boolean(a.dueDate);
        return direction * taskDateKey(a.dueDate).localeCompare(taskDateKey(b.dueDate));
    });

    renderTaskList($('taskList'), filtered,
        allTasks.length === 0 ? 'Belum ada tugas. Tambahkan tugas pertamamu!' : 'Tidak ada tugas yang cocok.');
}

$('searchForm').addEventListener('submit', event => {
    event.preventDefault();
    applyTaskFilters();
});
// Reset mengosongkan form dulu, baru daftar ditampilkan ulang
$('searchForm').addEventListener('reset', () => setTimeout(applyTaskFilters));
$('searchTask').addEventListener('input', () => {
    if (!$('searchTask').value) applyTaskFilters();
});
$('sortDate').addEventListener('change', applyTaskFilters);
$('filterStatus').addEventListener('change', applyTaskFilters);
$('filterPriority').addEventListener('change', applyTaskFilters);

// ===== Calendar =====
function renderCalendar() {
    const year = shownMonth.getFullYear();
    const month = shownMonth.getMonth();
    const offset = (new Date(year, month, 1).getDay() + 6) % 7; // mulai Senin
    const days = new Date(year, month + 1, 0).getDate();

    $('monthTitle').textContent = shownMonth.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });

    let html = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']
        .map(name => `<span class="day-name">${name}</span>`).join('');
    html += '<span></span>'.repeat(offset);

    for (let day = 1; day <= days; day++) {
        const key = dateKey(new Date(year, month, day));
        const tasks = allTasks.filter(task => taskDateKey(task.dueDate) === key);

        const dots = [
            tasks.some(task => task.status === 'To Do') ? '<i class="dot open"></i>' : '',
            tasks.some(task => task.status === 'In Progress') ? '<i class="dot doing"></i>' : '',
            tasks.some(task => task.status === 'Completed') ? '<i class="dot done"></i>' : '',
            notes.some(note => note.date === key) ? '<i class="dot note"></i>' : ''
        ].join('');

        const classes = ['day', key === dateKey(new Date()) ? 'today' : '', key === selectedDate ? 'selected' : ''].join(' ');

        html += `<button type="button" class="${classes}" data-date="${key}">${day}<span class="dots">${dots}</span></button>`;
    }

    $('calendarGrid').innerHTML = html;
    renderDayDetail();
    renderReminders();
}

function renderDayDetail() {
    $('selectedTitle').textContent = formatDate(selectedDate, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

    renderTaskList($('dayTasks'), allTasks.filter(task => taskDateKey(task.dueDate) === selectedDate), 'Tidak ada tugas di tanggal ini.');

    const dayNotes = notes.filter(note => note.date === selectedDate);

    $('dayNotes').innerHTML = dayNotes.length === 0
        ? '<p class="empty-message">Belum ada catatan.</p>'
        : dayNotes.map(note => `
            <div class="task-item">
                <p class="note-text">${escapeHTML(note.text)}</p>
                <div class="task-details">
                    <button type="button" class="edit-task-btn edit-note" data-note-id="${note.id}">Ubah</button>
                    <button type="button" class="delete-task-btn delete-note" data-note-id="${note.id}">Hapus</button>
                </div>
            </div>`).join('');
}

function changeMonth(step) {
    shownMonth = new Date(shownMonth.getFullYear(), shownMonth.getMonth() + step, 1);
    selectedDate = dateKey(shownMonth);
    resetNoteForm();
    renderCalendar();
}

$('prevMonth').addEventListener('click', () => changeMonth(-1));
$('nextMonth').addEventListener('click', () => changeMonth(1));

$('calendarGrid').addEventListener('click', event => {
    const day = event.target.closest('.day');
    if (!day) return;

    selectedDate = day.dataset.date;
    resetNoteForm();
    renderCalendar();
});


 // ===== Catatan (disimpan di PostgreSQL) =====

function noteDateKey(value) {
    if (!value) return '';
    return String(value).slice(0, 10);
}

// Mengambil semua catatan dari backend
async function loadNotes() {
    try {
        const response = await fetch(NOTES_API_URL);

        if (!response.ok) {
            throw new Error('Gagal mengambil data catatan.');
        }

        const data = await response.json();

        notes = data.map(note => ({
            ...note,
            date: noteDateKey(note.date)
        }));

        renderCalendar();

    } catch (error) {
        console.error('Error:', error);
        notes = [];
        renderCalendar();
    }
}

function resetNoteForm() {
    editingNoteId = null;
    $('noteForm').reset();
    $('saveNoteBtn').textContent = 'Tambah Catatan';
    $('cancelNoteBtn').hidden = true;
}

// Menambahkan atau mengedit catatan
$('noteForm').addEventListener('submit', async event => {
    event.preventDefault();

    const text = $('noteText').value.trim();

    if (!text) return;

    const isEditing = editingNoteId !== null;

    try {
        const response = await fetch(
            isEditing
                ? `${NOTES_API_URL}/${editingNoteId}`
                : NOTES_API_URL,
            {
                method: isEditing ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    text,
                    date: selectedDate
                })
            }
        );

        if (!response.ok) {
            const result = await response.json();
            throw new Error(result.message || 'Gagal menyimpan catatan.');
        }

        alert(isEditing
            ? 'Catatan berhasil diperbarui!'
            : 'Catatan berhasil ditambahkan!');

        resetNoteForm();
        await loadNotes();

    } catch (error) {
        console.error('Error:', error);
        alert(error.message || 'Terjadi kesalahan saat menyimpan catatan.');
    }
});

$('cancelNoteBtn').addEventListener('click', resetNoteForm);

// Menghapus catatan dari PostgreSQL
async function deleteNote(id) {
    if (!confirm('Hapus catatan ini?')) return;

    try {
        const response = await fetch(`${NOTES_API_URL}/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            const result = await response.json();
            throw new Error(result.message || 'Gagal menghapus catatan.');
        }

        alert('Catatan berhasil dihapus!');

        resetNoteForm();
        await loadNotes();

    } catch (error) {
        console.error('Error:', error);
        alert(error.message || 'Terjadi kesalahan saat menghapus catatan.');
    }
}

// ===== Navigasi =====
const menuItems = document.querySelectorAll('.menu-item');

menuItems.forEach(menu => {
    menu.addEventListener('click', event => {
        event.preventDefault();

        menuItems.forEach(item => item.classList.toggle('active', item === menu));
        document.querySelectorAll('.page-content').forEach(page => {
            page.classList.toggle('active', page.dataset.pageContent === menu.dataset.page);
        });
    });
});

// ===== Pengingat di Beranda (catatan hari ini dan mendatang) =====
function renderReminders() {
    const today = dateKey(new Date());
    const upcoming = notes
        .filter(note => note.date >= today)
        .sort((a, b) => a.date.localeCompare(b.date));

    $('reminderList').innerHTML = upcoming.length === 0
        ? '<p class="empty-message">Belum ada pengingat. Catatan dari Kalender akan muncul di sini.</p>'
        : upcoming.map(note => `
            <div class="task-item">
                <div class="task-info">
                    <h3 class="note-text">${escapeHTML(note.text)}</h3>
                    <p>${note.date === today ? 'Hari ini' : formatDate(note.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
                </div>
            </div>`).join('');
}

// ===== Popup tugas =====
const taskModal = $('taskModal');
const taskForm = $('taskForm');
const modalTitle = taskModal.querySelector('.modal-header h2');
const saveTaskBtn = taskForm.querySelector('.save-btn');

function openModal(task) {
    editingTaskId = task ? task.id : null;
    taskForm.reset();

    if (task) {
        $('taskTitle').value = task.title || '';
        $('taskDescription').value = task.description || '';
        $('taskCategory').value = task.category || '';
        $('taskPriority').value = task.priority || 'Medium';
        $('taskDueDate').value = taskDateKey(task.dueDate);
        $('taskStatus').value = task.status || 'To Do';
    }

    modalTitle.textContent = task ? 'Ubah Tugas' : 'Tambah Tugas';
    saveTaskBtn.textContent = task ? 'Simpan Perubahan' : 'Simpan Tugas';
    taskModal.style.display = 'flex';
}

function closeModal() {
    taskModal.style.display = 'none';
}

$('addTaskBtn').addEventListener('click', () => openModal(null));
$('closeModalBtn').addEventListener('click', closeModal);
$('cancelTaskBtn').addEventListener('click', closeModal);
taskModal.addEventListener('click', event => {
    if (event.target === taskModal) closeModal();
});

taskForm.addEventListener('submit', async event => {
    event.preventDefault();

    const title = $('taskTitle').value.trim();
    if (!title) {
        alert('Judul tugas wajib diisi.');
        return;
    }

    const isEditing = editingTaskId !== null;

    try {
        const response = await fetch(isEditing ? `${API_URL}/${editingTaskId}` : API_URL, {
            method: isEditing ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                title,
                description: $('taskDescription').value.trim(),
                category: $('taskCategory').value.trim(),
                priority: $('taskPriority').value,
                dueDate: $('taskDueDate').value || null,
                status: $('taskStatus').value
            })
        });

        if (!response.ok) {
            const result = await response.json();
            throw new Error(result.message || 'Gagal menyimpan tugas.');
        }

        alert(isEditing ? 'Tugas berhasil diperbarui!' : 'Tugas berhasil ditambahkan!');
        closeModal();
        await loadTasks();
    } catch (error) {
        console.error('Error:', error);
        alert(error.message || 'Terjadi kesalahan saat menyimpan tugas.');
    }
});

async function deleteTask(id) {
    if (!confirm('Apakah kamu yakin ingin menghapus tugas ini?')) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });

        if (!response.ok) {
            const result = await response.json();
            throw new Error(result.message || 'Gagal menghapus tugas.');
        }

        alert('Tugas berhasil dihapus!');
        await loadTasks();
    } catch (error) {
        console.error('Error:', error);
        alert(error.message || 'Terjadi kesalahan saat menghapus tugas.');
    }
}


// ===== Tombol Edit dan Delete (tugas dan catatan) =====

document.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;

    if (button.dataset.noteId) {
        const note = notes.find(
            item => item.id === Number(button.dataset.noteId)
        );

        if (!note) return;

        if (button.classList.contains('edit-note')) {
            editingNoteId = note.id;
            selectedDate = note.date;

            $('noteText').value = note.text;
            $('saveNoteBtn').textContent = 'Simpan Perubahan';
            $('cancelNoteBtn').hidden = false;
            $('noteText').focus();

        } else if (button.classList.contains('delete-note')) {
            deleteNote(note.id);
        }

    } else if (button.dataset.taskId) {
        const task = allTasks.find(
            item => String(item.id) === button.dataset.taskId
        );

        if (!task) return;

        if (button.classList.contains('edit-task-btn')) {
            openModal(task);
        } else {
            deleteTask(button.dataset.taskId);
        }
    }
});

loadTasks();
loadNotes();