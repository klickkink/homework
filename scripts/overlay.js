const burgerBtn = document.getElementById('burgerBtn')
const navClose = document.getElementById('navClose')
const mainNav = document.getElementById('mainNav')
const overlay = document.getElementById('overlay')

function openMenu() {
    mainNav.classList.add('open')
    overlay.classList.add('active')
}

function closeMenu() {
    mainNav.classList.remove('open')
    overlay.classList.remove('active')
}

burgerBtn.addEventListener('click', openMenu)
navClose.addEventListener('click', closeMenu)
overlay.addEventListener('click', closeMenu)