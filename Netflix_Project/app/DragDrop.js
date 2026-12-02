/**
 * DragDrop.js
 * Drag and drop of the favorites list (Profile tab) with Interact.js.
 * The user drags a movie by its handle and drops it over another one:
 * the dragged movie takes the position of the movie it was dropped on,
 * and the new order is saved in localStorage.
 */

document.addEventListener('DOMContentLoaded', () => {

    // Movie card under the pointer, ignoring the one being dragged
    const cardUnderPointer = (ev) => {
        return document.elementsFromPoint(ev.clientX, ev.clientY)
            .find(el => el.matches('#movie-list .movie') && el !== ev.target);
    };

    const clearDropTargets = () => {
        document.querySelectorAll('#movie-list .movie.drop-over')
            .forEach(card => card.classList.remove('drop-over'));
    };

    const moveMovie = (from, to) => {
        const my_movies = JSON.parse(localStorage.my_movies);
        const [movie] = my_movies.splice(from, 1);
        my_movies.splice(to, 0, movie);
        localStorage.my_movies = JSON.stringify(my_movies);
        indexContr();
    };

    interact('#movie-list .movie').draggable({
        allowFrom: '.drag-handle',
        listeners: {
            start(ev) {
                anime.remove(ev.target);
                ev.target.classList.add('dragging');
            },

            move(ev) {
                const card = ev.target;
                const x = (parseFloat(card.dataset.x) || 0) + ev.dx;
                const y = (parseFloat(card.dataset.y) || 0) + ev.dy;
                card.style.transform = `translate(${x}px, ${y}px)`;
                card.dataset.x = x;
                card.dataset.y = y;

                clearDropTargets();
                const target = cardUnderPointer(ev);
                if (target) target.classList.add('drop-over');
            },

            end(ev) {
                const card = ev.target;
                const target = cardUnderPointer(ev);
                clearDropTargets();
                card.classList.remove('dragging');

                if (target) {
                    moveMovie(Number(card.dataset.index), Number(target.dataset.index));
                    return;
                }

                // Dropped outside any movie: the card goes back to its place
                const x = parseFloat(card.dataset.x) || 0;
                const y = parseFloat(card.dataset.y) || 0;
                card.dataset.x = 0;
                card.dataset.y = 0;
                anime({
                    targets: card,
                    translateX: [x, 0],
                    translateY: [y, 0],
                    duration: 300,
                    easing: 'easeOutCubic'
                });
            }
        }
    });
});
