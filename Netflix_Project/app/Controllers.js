/**
 * Controllers.js
 * CONTROLLERS: application logic. They use the model (localStorage / TMDb API)
 * and call the views, which are rendered in the tabs or in the modal window.
 */

let searchResults = [];


// ---------- Profile tab: movies stored in localStorage ----------

const indexContr = () => {
    let my_movies = JSON.parse(localStorage.my_movies);
    document.getElementById('profile-list').innerHTML = indexView(my_movies);
    animateCards('#profile-list .movie');
};

const showContr = (i) => {
    let movie = JSON.parse(localStorage.my_movies)[i];
    openModal(showView(movie));
};

const newContr = () => {
    openModal(newView());
};

const createContr = () => {
    if (document.getElementById('titulo').value.trim() === "") {
        alert("The title is required");
        return;
    }
    let my_movies = JSON.parse(localStorage.my_movies);
    my_movies.push({
        title:     document.getElementById('titulo').value,
        director:  document.getElementById('director').value,
        thumbnail: document.getElementById('miniatura').value
    });
    localStorage.my_movies = JSON.stringify(my_movies);
    closeModal();
    indexContr();
};

const editContr = (i) => {
    let movie = JSON.parse(localStorage.my_movies)[i];
    openModal(editView(i, movie));
};

const updateContr = (i) => {
    let my_movies = JSON.parse(localStorage.my_movies);
    my_movies[i].title     = document.getElementById('title').value;
    my_movies[i].director  = document.getElementById('director').value;
    my_movies[i].thumbnail = document.getElementById('thumbnail').value;
    localStorage.my_movies = JSON.stringify(my_movies);
    closeModal();
    indexContr();
};

const deleteContr = (i) => {
    if (confirm("Are you sure you want to delete this movie?")) {
        let my_movies = JSON.parse(localStorage.my_movies);
        my_movies.splice(i, 1);
        localStorage.my_movies = JSON.stringify(my_movies);
        indexContr();
    }
};

const resetContr = () => {
    localStorage.my_movies = JSON.stringify(initial_movies);
    indexContr();
};


// ---------- Home tab: search engine ----------

const showSearch = (message, query) => {
    document.getElementById('search').innerHTML = searchView(message);
    document.getElementById('query').value = query;
};

const searchContr = (query) => {
    query = query.trim();
    if (query === "" || !/^[\p{L}\p{N} .,:;'!&()_-]+$/u.test(query)) {
        showSearch("Please enter a valid title (letters, numbers and basic punctuation).", query);
        return;
    }
    if (typeof TMDB_TOKEN === "undefined") {
        showSearch("API key not found. Check the config.js file.", query);
        return;
    }

    const options = {
        method: 'GET',
        headers: {
            accept: 'application/json',
            Authorization: 'Bearer ' + TMDB_TOKEN
        }
    };

    fetch('https://api.themoviedb.org/3/search/movie?query=' + encodeURIComponent(query), options)
        .then(response => {
            if (!response.ok) throw { status: response.status };
            return response.json();
        })
        .then(response => {
            searchResults = response.results || [];
            showSearch("", query);
            document.getElementById('results').innerHTML = resultsView(searchResults);
            animateCards('#results .movie');
            navigateTo('movies', 'slide');
        })
        .catch(err => {
            let message = "Could not connect to TMDb. Check your internet connection.";
            if (err.status === 401) message = "Invalid API key.";
            else if (err.status) message = "TMDb returned an error (" + err.status + "). Try again later.";
            showSearch(message, query);
        });
};


// ---------- Movies tab: add a movie from the search results ----------

const alreadySaved = (movie) => {
    return JSON.parse(localStorage.my_movies).some(m =>
        m.id !== undefined ? m.id === movie.id
                           : String(m.title).toLowerCase() === movie.title.toLowerCase());
};

const addFromAPIContr = async (movie) => {
    if (!movie || !movie.id || !movie.title) {
        alert("The movie data is not valid");
        return;
    }
    if (alreadySaved(movie)) {
        alert("This movie is already in your list");
        return;
    }

    let director = "";
    let directorFound = true;
    try {
        const response = await fetch('https://api.themoviedb.org/3/movie/' + movie.id + '/credits', {
            method: 'GET',
            headers: {
                accept: 'application/json',
                Authorization: 'Bearer ' + TMDB_TOKEN
            }
        });
        if (!response.ok) throw new Error(response.status);
        const credits = await response.json();
        const found = (credits.crew || []).find(person => person.job === "Director");
        if (found) director = found.name;
        else directorFound = false;
    } catch (err) {
        directorFound = false;
    }

    let my_movies = JSON.parse(localStorage.my_movies);
    my_movies.push({
        id:        movie.id,
        title:     movie.title,
        director:  director,
        thumbnail: movie.poster_path ? "https://image.tmdb.org/t/p/w500" + movie.poster_path : ""
    });
    localStorage.my_movies = JSON.stringify(my_movies);
    indexContr();
    alert(directorFound ? "Movie added to your list"
                        : "Movie added to your list, but its director could not be loaded");
};


// ---------- Keywords ----------

const cleanKeyword = (keyword) => {
    return keyword
        .replace(/[^a-zñáéíóú0-9 ]+/igm, "")  // Remove special characters
        .trim()                                // Remove leading and trailing spaces
        .toLowerCase();                        // Convert to lowercase
};

const processKeywords = (keywords) => {
    const list = [];
    for (const keyword of keywords) {
        const clean = cleanKeyword(keyword.name);
        if (clean !== "" && !list.includes(clean)) list.push(clean);
    }
    return list.sort();
};

const keywordsView = (movieId) => {
    const movie = searchResults.find(m => m.id === movieId);
    const heading = "<h2>Keywords" + (movie ? ": " + esc(movie.title) : "") + "</h2>";
    const back = `<div class="actions">
                      <button class="my-keywords">View my keywords</button>
                      <button class="index">Back</button>
                  </div>`;

    if (typeof TMDB_TOKEN === "undefined") {
        openModal(heading + "<p>API key not found. Check the config.js file.</p>" + back);
        return;
    }
    openModal(heading + "<p>Loading keywords...</p>");

    const options = {
        method: 'GET',
        headers: {
            accept: 'application/json',
            Authorization: 'Bearer ' + TMDB_TOKEN
        }
    };

    fetch('https://api.themoviedb.org/3/movie/' + movieId + '/keywords', options)
        .then(response => {
            if (!response.ok) throw { status: response.status };
            return response.json();
        })
        .then(response => {
            const keywords = processKeywords(response.keywords || []);

            if (keywords.length === 0) {
                openModal(heading + "<p>This movie has no keywords.</p>" + back);
                return;
            }
            let view = heading + `<div class="keyword-list">`;
            for (const keyword of keywords) {
                view += `<div class="keyword">
                             ${esc(keyword)}
                             <button class="add-keyword" data-keyword="${esc(keyword)}">Add to my list</button>
                         </div>\n`;
            }
            openModal(view + `</div>` + back);
        })
        .catch(err => {
            let message = "Could not connect to TMDb. Check your internet connection.";
            if (err.status === 401) message = "Invalid API key.";
            else if (err.status) message = "TMDb returned an error (" + err.status + "). Try again later.";
            openModal(heading + "<p>" + message + "</p>" + back);
        });
};

const addKeywordToList = (keyword) => {
    if (!keyword) {
        alert("The keyword is not valid");
        return;
    }
    const my_keywords = JSON.parse(localStorage.my_keywords || "[]");
    if (my_keywords.includes(keyword)) {
        alert("This keyword is already in your list");
        return;
    }
    my_keywords.push(keyword);
    localStorage.my_keywords = JSON.stringify(my_keywords);
    alert("Keyword added to your list");
};

const removeKeywordFromList = (i) => {
    const my_keywords = JSON.parse(localStorage.my_keywords || "[]");
    my_keywords.splice(i, 1);
    localStorage.my_keywords = JSON.stringify(my_keywords);
    myKeywordsView();
};

const myKeywordsView = () => {
    const my_keywords = JSON.parse(localStorage.my_keywords || "[]");
    let view = "<h2>My Keywords</h2>";

    if (my_keywords.length === 0) {
        view += "<p>Your list is empty. Add keywords from the keywords of a movie.</p>";
    }
    view += `<div class="keyword-list">`;
    my_keywords.forEach((keyword, i) => {
        view += `<div class="keyword">
                     ${esc(keyword)}
                     <button class="remove-keyword" data-my-id="${i}">Remove</button>
                 </div>\n`;
    });
    view += `</div>`;

    openModal(view + `<div class="actions">
                          <button class="index">Back</button>
                      </div>`);
};
