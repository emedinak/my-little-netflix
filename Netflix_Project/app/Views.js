/**
 * Views.js
 * VIEWS: functions that generate the HTML inserted in the sections and in the modal window.
 */

const esc = (text) => String(text ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");


// Third tab (Profile): movies stored in localStorage
const indexView = (movies) => {
    let view = `<div id="movie-list" class="movie-grid">`;

    movies.forEach((movie, i) => {
        view += `
        <div class="movie" data-index="${i}">
            <div class="drag-handle swiper-no-swiping" title="Drag to reorder">&#9776; drag</div>
            <div class="movie-img">
                <img data-my-id="${i}" src="${esc(movie.thumbnail)}" onerror="this.src='files/noimage.png'"/>
            </div>
            <div class="title">
                ${esc(movie.title) || "<em>No title</em>"}
            </div>
            <div class="actions">
                <button class="show" data-my-id="${i}">show</button>
                <button class="edit" data-my-id="${i}">edit</button>
                <button class="delete" data-my-id="${i}">delete</button>
            </div>
        </div>\n`;
    });

    view += `</div>
        <div class="actions list-actions">
            <button class="new">add</button>
            <button class="find">search tmdb</button>
            <button class="my-keywords">view my keywords</button>
            <button class="reset">reset</button>
        </div>`;

    return view;
};


const editView = (i, movie) => {
    return `<h2>Edit Movie </h2>
        <div class="field">
        Title <br>
        <input  type="text" id="title" placeholder="Title"
                value="${esc(movie.title)}">
        </div>
        <div class="field">
        Director <br>
        <input  type="text" id="director" placeholder="Director"
                value="${esc(movie.director)}">
        </div>
        <div class="field">
        Thumbnail <br>
        <input  type="text" id="thumbnail" placeholder="Thumbnail URL"
                value="${esc(movie.thumbnail)}">
        </div>
        <div class="actions">
            <button class="update" data-my-id="${i}">
                Update
            </button>
            <button class="index">
                Back
            </button>
        </div>`;
};


const showView = (movie) => {
    return `<h2>Movie</h2>
        <p>
            <strong>Title:</strong> ${esc(movie.title)}<br>
            <strong>Director:</strong> ${esc(movie.director)}
        </p>
        <div class="actions">
            <button class="index">Back</button>
        </div>`;
};


const newView = () => {
    return `<h2>Create Movie</h2>
        <div class="field">
        Title <br>
        <input  type="text" id="titulo" placeholder="Title">
        </div>
        <div class="field">
        Director <br>
        <input  type="text" id="director" placeholder="Director">
        </div>
        <div class="field">
        Thumbnail <br>
        <input  type="text" id="miniatura" placeholder="Thumbnail URL">
        </div>
        <div class="actions">
            <button class="create">Create</button>
            <button class="index">Back</button>
        </div>`;
};


// First tab (Home): movie search engine
const searchView = (message = "") => {
    return `<div class="field">
            Title <br>
            <input  type="text" id="query" placeholder="Movie title">
        </div>
        <div class="actions">
            <button class="search">Search</button>
        </div>
        <p class="message">${message}</p>`;
};


// Second tab (Movies): search results
const resultsView = (results) => {
    if (results.length === 0) {
        return `<p class="message">No movies found for that search.</p>`;
    }

    let view = `<div class="movie-grid">`;

    results.forEach((movie, i) => {
        const poster = movie.poster_path ? "https://image.tmdb.org/t/p/w500" + movie.poster_path : "files/noimage.png";
        view += `
        <div class="movie">
            <div class="movie-img">
                <img src="${poster}" onerror="this.src='files/noimage.png'"/>
            </div>
            <div class="title">
                ${esc(movie.title) || "<em>No title</em>"}
            </div>
            <div class="info">
                Release date: ${esc(movie.release_date) || "Unknown"}
                <div class="overview">${esc(movie.overview) || "No synopsis available."}</div>
            </div>
            <div class="actions">
                <button class="add-from-api" data-my-id="${i}">add</button>
                <button class="keywords" data-my-id="${movie.id}">keywords</button>
            </div>
        </div>\n`;
    });

    return view + `</div>`;
};
