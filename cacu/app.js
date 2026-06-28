import { loading } from '../app.js'; loading()
import { get, set } from '../storage.js'

let subjects = get('subjects') || []
const save = () => set('subjects', subjects)

const list = document.querySelector('.list')
const template = document.querySelector('template')
const result = document.querySelector('.result')
const form = document.querySelector('form')

const calculate = () => {
    let totalWeightedGrade = 0
    let totalUnits = 0

    subjects.forEach(s => {
        totalWeightedGrade += s.grade * s.units
        totalUnits += s.units
    })

    return totalUnits === 0 ? 0 : totalWeightedGrade / totalUnits
}

const gwa = () => {
    result.textContent = `Your GWA is: ${calculate().toFixed(2)}`
}

const update = () => {
    save()
    render()
    gwa()
}

const add = () => {
    const units = document.querySelector('#units')
    const grade = document.querySelector('#grade')

    subjects.unshift({
        id: crypto.randomUUID(),
        units: parseFloat(units.value),
        grade: parseFloat(grade.value)
    })

    update()
}

const remove = (id) => {
    subjects = subjects.filter(s => s.id !== id)
    update()
}

function render() {
    list.innerHTML = ''

    if (subjects.length === 0) {
        const empty = document.createElement('div')
        empty.className =
            "text-center p-4 text-lg text-blue-600 rounded-xl bg-white border border-slate-200 shadow-sm cursor-pointer"

        empty.textContent = '+ Add a subject'

        empty.addEventListener('click', () => {
            document.querySelector('#units').focus()
        })

        list.appendChild(empty)
        return
    }

    subjects.forEach((subject, index) => {
        const clone = template.content.cloneNode(true)

        const card = clone.querySelector('.card')
        card.dataset.id = subject.id

        clone.querySelector('.count').textContent = index + 1
        clone.querySelector('.units').textContent = subject.units
        clone.querySelector('.grade').textContent = subject.grade

        list.appendChild(clone)
    })
}

list.addEventListener('click', e => {
    const del = e.target.closest('.del')

    if (del) {
        const card = e.target.closest('.card')
        remove(card.dataset.id)
        return
    }

    const field = e.target.closest('.units, .grade')
    if (!field) return

    field.contentEditable = true
    field.focus()

    const handler = () => {
        field.contentEditable = false

        const card = field.closest('.card')
        const subject = subjects.find(s => s.id === card.dataset.id)

        const value = parseFloat(field.textContent.trim())

        if (field.classList.contains('units')) {
            subject.units = value
        }

        if (field.classList.contains('grade')) {
            subject.grade = value
        }

        update()
        field.removeEventListener('blur', handler)
    }

    field.addEventListener('blur', handler)
})

form.addEventListener('submit', e => {
    e.preventDefault()

    const units = document.querySelector('#units')

    add()

    form.reset()
    units.focus()
})

update()