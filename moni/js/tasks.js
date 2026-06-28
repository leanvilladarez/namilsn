import { get, set } from '../../storage.js'
import { updateSubjects } from './subjects.js'

let tasks = get('tasks') || []
const saveTasks = () => set('tasks', tasks)

const taskForm = document.querySelector('#taskForm')
const taskList = document.querySelector('#taskList')

let activeSubjectId = null

function setActiveSubject(subject) {
    activeSubjectId = subject.id
    document.querySelector('.subject').textContent = subject.name
    renderTasks()
}

function getTasks() {
    return tasks
}

function updateTasks() {
    saveTasks()
    renderTasks()
}

function renderTasks() {
    taskList.innerHTML = ''

    if(tasks.length === 0) {
        const empty = document.createElement('div')
        empty.className =
            "text-center p-4 text-lg text-green-500 rounded-xl bg-white border border-slate-200 shadow-sm cursor-pointer"

        empty.textContent = '+ Add a task'

        empty.addEventListener('click', () => {
            document.querySelector('#taskInput').focus()
        })

        taskList.appendChild(empty)
        return
    }

    tasks
        .filter(t => t.subjectId === activeSubjectId)
        .forEach(task => {
            const template = document.querySelector('#taskTemplate')
            const clone = template.content.cloneNode(true)

            const card = clone.querySelector('.taskCard')
            card.dataset.id = task.id

            clone.querySelector('.taskName').textContent = task.name
            clone.querySelector('.dueDate').textContent = task.due
            clone.querySelector('.check').checked = task.completed

            taskList.appendChild(clone)
        })
}

function addTask() {
    const taskInput = document.querySelector('#taskInput')
    const dueInput = document.querySelector('#dueInput')

    const name = taskInput.value.trim()
    const due = new Date(dueInput.value)
    const formatter = new Intl.DateTimeFormat('en-US', {
        weekday: 'short',
        month: 'long',
        day: 'numeric'
    })
    const formatted = formatter.format(due)
    const today = Date.now()
    if(due < today){
        alert('Invalid date!')
        return
    }
    if (!name) return
    tasks.push({
        id: crypto.randomUUID(),
        subjectId: activeSubjectId,
        name,
        due: formatted,
        completed: false
    })

    updateTasks()
    updateSubjects()
}

function del(subjectId) {
    tasks = tasks.filter(t => t.subjectId !== subjectId)
    updateTasks()
}

taskList.addEventListener('click', e => {
    const card = e.target.closest('.taskCard')
    if (!card) return

    const task = tasks.find(t => t.id === card.dataset.id)
    if (!task) return

    const deleteBtn = e.target.closest('.deleteTask')

    if (deleteBtn) {
        if (!confirm("Delete task?")) return;
        tasks = tasks.filter(t => t.id !== task.id)
        updateTasks()
    }

    const editBtn = e.target.closest('.editTask')

    if (editBtn) {
        const nameEl = card.querySelector('.taskName')

        nameEl.contentEditable = true
        nameEl.focus()

        let saved = false

        const saveEdit = () => {
            if (saved) return
            saved = true
            task.name = nameEl.textContent.trim()
            nameEl.contentEditable = false
            updateTasks()
        }
        nameEl.addEventListener('blur', saveEdit)
        return
    }
})

taskList.addEventListener('change', e => {
    if(!e.target.classList.contains('check')) return
    const id = e.target.closest('.taskCard').dataset.id
    const task = tasks.find(t => t.id === id)
    task.completed = e.target.checked
    updateTasks()
    updateSubjects()
})

updateTasks()

export {
    taskForm,
    addTask,
    setActiveSubject,
    del,
    getTasks
}