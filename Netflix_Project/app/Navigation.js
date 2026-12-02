
/**
 * Navigation.js
 * Este archivo gestiona la navegación entre las secciones de la aplicación.
 *
 * - Las secciones (<section>) son las diapositivas de un Swiper: se puede navegar con gestos
 *   (deslizando) o pulsando los enlaces <a> del menú.
 * - Cada enlace <a> se conecta con su sección mediante el atributo href, y define con
 *   navigation-type cómo se navega y con animation-type qué animación se reproduce
 *   al mostrar la sección (fade | slide | zoom).
 * - Las animaciones se hacen con AnimeJS.
 * - También se gestiona la ventana modal (openModal / closeModal) donde se muestran
 *   las vistas de detalle, edición, creación y keywords.
 */

let swiper;
let pendingAnimation = null;

const links = () => [...document.querySelectorAll('nav a')];
const sections = () => [...document.querySelectorAll('main section')];


// ---------- Animations ----------

const animations = {
    fade:  { opacity: [0, 1] },
    slide: { opacity: [0, 1], translateY: [40, 0] },
    zoom:  { opacity: [0, 1], scale: [0.92, 1] }
};

const animateIn = (element, type = 'fade') => {
    anime.remove(element);
    anime({
        targets: element,
        duration: 500,
        easing: 'easeOutCubic',
        ...(animations[type] || animations.fade)
    });
};

// Cards entering one after another
const animateCards = (selector) => {
    anime({
        targets: selector,
        opacity: [0, 1],
        translateY: [20, 0],
        delay: anime.stagger(60),
        duration: 400,
        easing: 'easeOutQuad'
    });
};


// ---------- Sections ----------

const setActiveLink = (index) => {
    links().forEach((link, i) => {
        link.classList.toggle('active', i === index);
        if (i === index) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
    });
};

const navigateTo = (sectionId, animationType) => {
    const index = sections().findIndex(section => section.id === sectionId);
    if (index === -1) return;

    if (swiper.activeIndex === index) {
        animateIn(sections()[index].querySelector('.section-content'), animationType);
    } else {
        pendingAnimation = animationType;
        swiper.slideTo(index);
    }
};


// ---------- Modal window ----------

let modalClosing = false;

const openModal = (html, animationType = 'zoom') => {
    const modal = document.getElementById('modal');
    const content = document.getElementById('modal-content');
    content.innerHTML = html;

    if (!modal.hidden && !modalClosing) return;   // already open: only the content changes

    modalClosing = false;
    modal.hidden = false;
    anime.remove(['#modal .modal-backdrop', content]);
    anime({ targets: '#modal .modal-backdrop', opacity: [0, 1], duration: 300, easing: 'linear' });
    animateIn(content, animationType);
};

const closeModal = () => {
    const modal = document.getElementById('modal');
    if (modal.hidden || modalClosing) return;

    modalClosing = true;
    anime({
        targets: '#modal-content',
        opacity: [1, 0],
        scale: [1, 0.92],
        duration: 250,
        easing: 'easeInCubic'
    });
    anime({
        targets: '#modal .modal-backdrop',
        opacity: [1, 0],
        duration: 250,
        easing: 'linear',
        complete: () => {
            if (modalClosing) {
                modal.hidden = true;
                modalClosing = false;
            }
        }
    });
};


// ---------- Initialization ----------

document.addEventListener('DOMContentLoaded', () => {
    swiper = new Swiper('#app-swiper', {
        speed: 500,
        slidesPerView: 1,
        noSwipingSelector: 'input, .swiper-no-swiping',
        on: {
            slideChange: (s) => {
                const link = links()[s.activeIndex];
                const type = pendingAnimation || link.getAttribute('animation-type');
                pendingAnimation = null;
                setActiveLink(s.activeIndex);
                animateIn(sections()[s.activeIndex].querySelector('.section-content'), type);
            }
        }
    });

    links().forEach(link => {
        link.addEventListener('click', (event) => {
            event.preventDefault();
            if (link.getAttribute('navigation-type') === 'section') {
                navigateTo(link.getAttribute('href').substring(1), link.getAttribute('animation-type'));
            }
        });
    });

    document.querySelector('#modal .modal-backdrop').addEventListener('click', closeModal);

    // Initial state: first section visible with its animation
    setActiveLink(0);
    animateIn(sections()[0].querySelector('.section-content'), links()[0].getAttribute('animation-type'));
});
