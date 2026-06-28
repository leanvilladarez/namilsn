import { loading } from '../app.js'; loading()
import { get, set } from '../storage.js'

let accounts = get('accounts') || []
const save = () => set('accounts', accounts)

const accList = document.querySelector('.accList')
const input = document.querySelector('.input')

input.addEventListener('submit', 
    e => {
    e.preventDefault()
    add()
    input.reset()
    input.classList.add('hidden')
})

const backbtn = document.querySelector('.back')
backbtn.addEventListener('click', () => {
    input.classList.add('hidden')
})

const addbtn = document.querySelector('.add')
addbtn.addEventListener('click', () => {
    input.classList.remove('hidden')
    document.querySelector('#type').focus()
})

const search = document.querySelector('#search')
search.addEventListener('input', () => {
    const query = search.value.toLowerCase()
    document.querySelectorAll('.card').forEach(c => {
        const type = c.querySelector('.type').textContent.toLowerCase()
        const email = c.querySelector('.email').textContent.toLowerCase()

        c.style.display = type.includes(query) || email.includes(query) ? '' : 'none'
    })
})

function update(){
    save()
    render()
}

function render(){
    const template = document.querySelector('template')
    accList.innerHTML = ''

    if (accounts.length === 0) {
        const empty = document.createElement('div')
        empty.className =
            "text-center p-4 text-lg text-violet-600 rounded-xl bg-white border border-slate-200 shadow-sm cursor-pointer"

        empty.textContent = '+ Add an account'

        empty.addEventListener('click', () => {
            input.classList.remove('hidden')
            document.querySelector('#type').focus()
        })

        accList.appendChild(empty)
        return
    }

    accounts.forEach(acc => {
        const clone = template.content.cloneNode(true)
        const card = clone.querySelector('.card')
        card.dataset.id = acc.id

        clone.querySelector('.type').textContent = `${acc.type}`
        clone.querySelector('.email').textContent = `${acc.email}`
        clone.querySelector('.password').textContent = acc.visible ? acc.password : '*'.repeat(acc.password.length)

        accList.appendChild(clone)
    })
}

function add(){
    const type = document.querySelector('#type')
    const email = document.querySelector('#email')
    const password = document.querySelector('#password')

    if(!email || !password) return

    accounts.unshift({
        id: crypto.randomUUID(),
        type: type.value.trim(),
        email: email.value.trim(),
        password: password.value.trim(),
        visible: false
    })

    update()
}

function remove(id){
    accounts = accounts.filter(acc => acc.id !== id)
    update()
}

function togglePass(id){
    const acc = accounts.find(acc => acc.id == id)
    if(!acc) return

    acc.visible = !acc.visible
    update()
}

accList.addEventListener('click', e => {
    const del = e.target.closest('.del')
    if(del){
        if (!confirm("Delete account?")) return;
        const card = e.target.closest('.card')
        remove(card.dataset.id)
        return
    }

    const toggle = e.target.closest('.toggle')
    if(toggle){
        const card = e.target.closest('.card')
        togglePass(card.dataset.id)
        return
    }
})

update()
