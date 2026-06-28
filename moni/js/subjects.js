import { get, set } from '../../storage.js'
import { del, getTasks } from './tasks.js'

let subjects = get('subjects') || []
const saveSubjects = () => set('subjects', subjects)

const subjectForm = document.querySelector('#subjectForm')
const subjectList = document.querySelector('#subjectList')
const backbtn = document.querySelector('.back')
backbtn.addEventListener('click', () => {subjectForm.classList.add('hidden')})
const addbtn = document.querySelector('.add')

let onSelectSubject = null

function setOnSelectSubject(fn) {
    onSelectSubject = fn
}

function updateSubjects() {
    saveSubjects()
    renderSubjects()
}

function renderSubjects() {
    subjectList.innerHTML = ''

    if(subjects.length === 0) {
        const empty = document.createElement('div')
        empty.className =
            "text-center p-4 text-lg text-green-500 rounded-xl bg-white border border-slate-200 shadow-sm cursor-pointer"

        empty.textContent = '+ Add a subject'

        empty.addEventListener('click', () => {
            subjectForm.classList.remove('hidden')
            document.querySelector('#subjectNameInput').focus()
        })

        subjectList.appendChild(empty)
        return
    }

    subjects.forEach(subject => {
        const template = document.querySelector('#subjectTemplate')
        const clone = template.content.cloneNode(true)

        const card = clone.querySelector('.subjectCard')
        card.dataset.id = subject.id

        clone.querySelector('.subjectName').textContent = subject.name
        clone.querySelector('.subjectSchedule').textContent = subject.schedule
        const count = getTasks().filter(t => t.subjectId === subject.id && t.completed === false).length
        clone.querySelector('.subjectTaskCount').textContent =
            count === 0 ? 'No active tasks' :
            count === 1 ? '1 active task' :
            `${count} active tasks`

        subjectList.appendChild(clone)
    })
}

function addSubject() {
    const nameInput = document.querySelector('#subjectNameInput')
    const scheduleInput = document.querySelector('#subjectScheduleInput')

    const name = nameInput.value.trim()
    const schedule = scheduleInput.value.trim()

    if (!name || !schedule) return

    subjects.unshift({
        id: crypto.randomUUID(),
        name,
        schedule
    })

    updateSubjects()
    subjectForm.classList.add('hidden')
}

subjectList.addEventListener('click', e => {

    const card = e.target.closest('.subjectCard')
    if (!card) return

    const subject = subjects.find(s => s.id === card.dataset.id)
    if (!subject) return

    const editBtn = e.target.closest('.editSubject')
    const deleteBtn = e.target.closest('.deleteSubject')

    const nameEl = card.querySelector('.subjectName')
    const scheduleEl = card.querySelector('.subjectSchedule')

    if (deleteBtn) {
        if (!confirm("Delete subject?")) return;
        subjects = subjects.filter(s => s.id !== subject.id)
        updateSubjects()
        
        del(subject.id)
        return
    }

    const isEditing = card.classList.contains('editing')
    if (editBtn) {
        if (!isEditing) {
            card.classList.add('editing')

            nameEl.contentEditable = true
            scheduleEl.contentEditable = true

            nameEl.focus()
            return
        }

        subject.name = nameEl.textContent.trim()
        subject.schedule = scheduleEl.textContent.trim()

        nameEl.contentEditable = false
        scheduleEl.contentEditable = false

        card.classList.remove('editing')

        updateSubjects()
        return
    }

    if (onSelectSubject && !isEditing) {
        onSelectSubject(subject)
    }
})

updateSubjects()

export {
    subjectForm,
    addSubject,
    setOnSelectSubject,
    updateSubjects
}