'use strict';

const toggle = document.querySelector('.menu-toggle');
const menu = document.querySelector('.mobile-disclosure');
const navbar = document.querySelector('.navbar');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const desktopPointer = matchMedia('(min-width: 721px) and (hover: hover) and (pointer: fine)');
const desktop = matchMedia('(min-width: 721px)');

if (toggle && menu) {
    menu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            menu.open = false;
            const target = link.hash && document.getElementById(link.hash.slice(1));
            if (target) {
                target.tabIndex = -1;
                target.focus({ preventScroll: true });
            } else {
                toggle.focus();
            }
        });
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && menu.open) {
            menu.open = false;
            toggle.focus();
        }
    });
    document.addEventListener('click', event => {
        if (menu.open && !menu.contains(event.target)) menu.open = false;
    });
    desktop.addEventListener?.('change', event => {
        if (event.matches) menu.open = false;
    });
}

function decoration(className) {
    const element = document.createElement('div');
    element.className = className;
    element.setAttribute('aria-hidden', 'true');
    document.body.prepend(element);
    return element;
}

function updateNavbar() {
    navbar?.classList.toggle('scrolled', scrollY > 40);
}

window.addEventListener('scroll', updateNavbar, { passive: true });
updateNavbar();

const light = document.createElement('div');
light.className = 'cinematic-light-fill';
decoration('cinematic-light').append(light);
const runningAnimations = new Set();
const easing = 'cubic-bezier(.22, 1, .36, 1)';

function animate(element, frames, options, cleanup) {
    const animation = element.animate(frames, options);
    runningAnimations.add(animation);
    const finish = () => {
        runningAnimations.delete(animation);
        cleanup?.();
    };
    animation.finished.then(finish, finish);
    return animation;
}

function playEntrance() {
    if (!motion.matches || !Element.prototype.animate || location.hash || scrollY > 0) return;

    const mark = decoration('brand-mark opening-mark');
    mark.textContent = document.querySelector('.brand-mark:not(.opening-mark)')?.textContent ?? '';
    animate(mark, [
        { opacity: 0, transform: 'translate(-50%, -50%) scale(.75)' },
        { opacity: 1, transform: 'translate(-50%, -50%) scale(1)', offset: .35 },
        { opacity: 0, transform: 'translate(-50%, -68%) scale(1.1)' }
    ], { duration: 720, easing }, () => mark.remove());

    document.querySelectorAll('.hero-role, .hero h1').forEach((heading, index) => {
        const animation = animate(heading, [
            { opacity: .15, transform: 'translateY(16px)', clipPath: 'inset(0 0 35% 0)' },
            { opacity: 1, transform: 'translateY(0)', clipPath: 'inset(0 0 0 0)' }
        ], { duration: 680, delay: 90 + index * 105, easing });
        heading.closest('.hero')?.addEventListener('focusin', () => animation.cancel(), { once: true });
    });

    if (desktopPointer.matches) {
        animate(light, [
            { transform: 'scale(1.08) translate(-2%, 1%)' },
            { transform: 'scale(1.08) translate(2%, -1%)' },
            { transform: 'none' }
        ], { duration: 4800, easing: 'ease-in-out' });
    }
}

function reveal(element) {
    if (element.matches('.work-section .section-heading')) {
        animate(element, [{ opacity: .65 }, { opacity: 1 }], { duration: 420, easing });
    } else if (element.matches('.skill-row')) {
        const bar = element.querySelector('.skill-bar span');
        if (bar) animate(bar, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
            { duration: 860, easing });
    } else if (!element.contains(document.activeElement)) {
        const animation = animate(element, [
            { opacity: .55, transform: 'translateY(14px)' },
            { opacity: 1, transform: 'translateY(0)' }
        ], { duration: 520, easing });
        element.addEventListener('focusin', () => animation.cancel(), { once: true });
    }
}

let observer;

function watchReveals() {
    observer?.disconnect();
    if (!motion.matches || !Element.prototype.animate || !('IntersectionObserver' in window)) return;

    observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting || !motion.matches) return;
            observer.unobserve(entry.target);
            entry.target.dataset.cinematicSeen = '';
            reveal(entry.target);
        });
    });
    document.querySelectorAll(
        ':is(.work-section .section-heading, .work-section .project, .skill-row, .about-layout, .engine-container):not([data-cinematic-seen])'
    ).forEach(element => observer.observe(element));
}

let pointerFrame = 0;
let lastPointer;
let magneticButton;

function resetPointerEffects() {
    cancelAnimationFrame(pointerFrame);
    pointerFrame = 0;
    lastPointer = null;
    magneticButton?.classList.remove('is-magnetic');
    magneticButton = null;
}

function updatePointerEffects() {
    pointerFrame = 0;
    if (!lastPointer || !motion.matches || !desktopPointer.matches) return;
    const { clientX, clientY, target } = lastPointer;
    magneticButton?.classList.remove('is-magnetic');

    const button = target.closest('.button, .nav-contact, .engine-button');
    magneticButton = button;
    if (button && !button.matches(':focus-visible')) {
        const rect = button.getBoundingClientRect();
        button.style.setProperty('--magnet-x', ((clientX - rect.left) / rect.width - 0.5) * 12 + 'px');
        button.style.setProperty('--magnet-y', ((clientY - rect.top) / rect.height - 0.5) * 8 + 'px');
        button.classList.add('is-magnetic');
    }
}

document.addEventListener('pointermove', event => {
    if (!motion.matches || !desktopPointer.matches || event.pointerType !== 'mouse' ||
        !(event.target instanceof Element)) return;
    lastPointer = event;
    if (!pointerFrame) pointerFrame = requestAnimationFrame(updatePointerEffects);
}, { passive: true });
document.documentElement.addEventListener('pointerleave', resetPointerEffects);
window.addEventListener('blur', resetPointerEffects);
window.addEventListener('scroll', resetPointerEffects, { passive: true });
desktopPointer.addEventListener?.('change', resetPointerEffects);
motion.addEventListener?.('change', () => {
    if (!motion.matches) {
        runningAnimations.forEach(animation => animation.cancel());
        resetPointerEffects();
    }
    watchReveals();
});

playEntrance();
watchReveals();
