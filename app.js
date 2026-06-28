export function loading(){
    const load = document.querySelector('.load')
    load.classList.remove('hidden')
   setTimeout(() => {
       load.classList.add('hidden')
   }, 800)
   const main = document.querySelectorAll('main')
   main.forEach(main => main.classList.remove('hidden'))
}

loading()