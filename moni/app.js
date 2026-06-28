import { setOnSelectSubject, subjectForm, addSubject } from './js/subjects.js'
import { taskForm, addTask, setActiveSubject } from './js/tasks.js'
import { todoForm, addTodo } from './js/todos.js'
import { loading } from '../app.js';

const subjectsSection = document.getElementById('subjectsSection')
const tasksSection = document.getElementById('tasksSection')
const todosSection = document.getElementById('todosSection')
const subjects = document.querySelector('.subjects')
const todos = document.querySelector('.todos')
const addbtn = document.querySelector('#addbtn')

const state = {
    view: 'subjectsSection',
    selectedSubject: null
}

function renderView() {
    subjectsSection.classList.add('hidden')
    tasksSection.classList.add('hidden')
    todosSection.classList.add('hidden')
    subjects.classList.remove('active')
    todos.classList.remove('active')

    if (state.view === 'subjectsSection') {
        subjectsSection.classList.remove('hidden')
        subjects.classList.add('active')
    }

    if (state.view === 'tasksSection') {
        tasksSection.classList.remove('hidden')
        subjects.classList.add('active')
    }

    if (state.view === 'todosSection') {
        todosSection.classList.remove('hidden')
        todos.classList.add('active')
    }
}

function goToSubjects() {
    state.view = 'subjectsSection'
    state.selectedSubject = null
    renderView()
}

function goToTasks(subject) {
    state.view = 'tasksSection'
    state.selectedSubject = subject.id

    setActiveSubject(subject)

    renderView()
}

document.getElementById('backbtn').addEventListener('click', goToSubjects)

document.querySelector('footer').addEventListener('click', e => {
    if (e.target.closest('.subjects')) {
        state.view = 'subjectsSection'
        renderView()
    }

    if (e.target.closest('.todos')) {
        state.view = 'todosSection'
        renderView()
    }
})

setOnSelectSubject(goToTasks)

addbtn.addEventListener('click', () => {
    subjectForm.classList.remove('hidden')
    document.querySelector('#subjectNameInput').focus()
})

subjectForm.addEventListener('submit', e => {
    e.preventDefault()
    addSubject()
    subjectForm.reset()
})

taskForm.addEventListener('submit', e => {
    e.preventDefault()
    addTask()
    taskForm.reset()
})

todoForm.addEventListener('submit', e => {
    e.preventDefault()
    addTodo()
    todoForm.reset()
})

renderView()