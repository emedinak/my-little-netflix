/**
 * Model.js
 * DATA MODEL: the movies are stored in localStorage under the key "my_movies".
 * The keywords of the custom list are stored under the key "my_keywords".
 */

let initial_movies = [
    { title: "Superlópez", director: "Javier Ruiz Caldera", thumbnail: "files/superlopez.png" },
    { title: "Jurassic Park", director: "Steven Spielberg", thumbnail: "files/jurassicpark.png" },
    { title: "Interstellar", director: "Christopher Nolan", thumbnail: "files/interstellar.png" }
];

localStorage.my_movies = localStorage.my_movies || JSON.stringify(initial_movies);
