import { get, set } from '../../storage.js'

let todos = get('todos') || []
const saveTodos = () => set('todos', todos)

const todoForm = document.querySelector('#todoForm')
const todoList = document.querySelector('#todoList')

function updateTodos() {
    saveTodos()
    renderTodos()
}

function renderTodos() {
    todoList.innerHTML = ''

    if(todos.length === 0) {
            const empty = document.createElement('div')
            empty.className =
                "text-center p-4 text-lg text-green-500 rounded-xl bg-white border border-slate-200 shadow-sm cursor-pointer"
    
            empty.textContent = '+ Add a todo'
    
            empty.addEventListener('click', () => {
                document.querySelector('#todoInput').focus()
            })
    
            todoList.appendChild(empty)
            return
        }

    todos.forEach(todo => {
        const template = document.querySelector('#todoTemplate')
        const clone = template.content.cloneNode(true)

        const card = clone.querySelector('.todoCard')
        card.dataset.id = todo.id

        clone.querySelector('.todoName').textContent = todo.name
        clone.querySelector('.check').checked = todo.completed

        todoList.appendChild(clone)
    })
}

function addTodo() {
    const input = document.querySelector('#todoInput')
    const name = input.value.trim()

    if (!name) return

    todos.push({
        id: crypto.randomUUID(),
        name,
        completed: false
    })

    updateTodos()
}

todoList.addEventListener('click', e => {
    const card = e.target.closest('.todoCard')
    if (!card) return

    const todo = todos.find(t => t.id === card.dataset.id)
    if (!todo) return

    const deleteBtn = e.target.closest('.deleteTodo')

    if (deleteBtn) {
        if (!confirm("Delete todo?")) return;
        todos = todos.filter(t => t.id !== todo.id)
        updateTodos()
    }

    const editBtn = e.target.closest('.editTodo')

    if (editBtn) {
        const nameEl = card.querySelector('.todoName')

        nameEl.contentEditable = true
        nameEl.focus()

        let saved = false

        const saveEdit = () => {
            if (saved) return
            saved = true
            todo.name = nameEl.textContent.trim()
            nameEl.contentEditable = false
            updateTodos()
        }
        nameEl.addEventListener('blur', saveEdit)
        return
    }
})

todoList.addEventListener('change', e => {
    if(!e.target.classList.contains('check')) return
    const id = e.target.closest('.todoCard').dataset.id
    const todo = todos.find(t => t.id === id)
    todo.completed = e.target.checked
    updateTodos()
})

updateTodos()

export {
    todoForm,
    addTodo
}