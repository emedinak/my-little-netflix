/**
 * Router.js
 * EVENT ROUTER: associates the click events of the buttons with the controllers,
 * checking the class of the element.
 */

const matchEvent = (ev, sel) => ev.target.matches(sel);
const myId = (ev) => Number(ev.target.dataset.myId);

document.addEventListener('click', ev => {
    if      (matchEvent(ev, '.index'))           closeModal  ();
    else if (matchEvent(ev, '.edit'))            editContr   (myId(ev));
    else if (matchEvent(ev, '.update'))          updateContr (myId(ev));
    else if (matchEvent(ev, '.show'))            showContr   (myId(ev));
    else if (matchEvent(ev, '.new'))             newContr    ();
    else if (matchEvent(ev, '.create'))          createContr ();
    else if (matchEvent(ev, '.delete'))          deleteContr (myId(ev));
    else if (matchEvent(ev, '.reset'))           resetContr  ();
    else if (matchEvent(ev, '.find'))            navigateTo  ('home', 'fade');
    else if (matchEvent(ev, '.search'))          searchContr (document.getElementById('query').value);
    else if (matchEvent(ev, '.keywords'))        keywordsView (myId(ev));
    else if (matchEvent(ev, '.add-keyword'))     addKeywordToList (ev.target.dataset.keyword);
    else if (matchEvent(ev, '.my-keywords'))     myKeywordsView ();
    else if (matchEvent(ev, '.remove-keyword'))  removeKeywordFromList (myId(ev));
    else if (matchEvent(ev, '.add-from-api')) {
        const button = ev.target;
        button.disabled = true;
        addFromAPIContr(searchResults[myId(ev)]).finally(() => button.disabled = false);
    }
});

document.addEventListener('keydown', ev => {
    if (ev.key === 'Enter' && matchEvent(ev, '#query')) searchContr(ev.target.value);
});


// Initialization
document.addEventListener('DOMContentLoaded', () => {
    showSearch("", "");
    indexContr();
});
