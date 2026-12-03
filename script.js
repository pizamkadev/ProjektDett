$(document).ready(function() {
    const params = new URLSearchParams(window.location.search);

    let film = params.get('film');
    let seans = params.get('seans');
    let sekcja_filmow = $('#sekcja-filmow');
    let sekcja_miejsc = $('#sekcja-miejsc');
    let wybarny_film = $('#wybrany-film');
    let wybarny_seans = $('#wybrany-seans');
    
    if(film && seans) {
        sekcja_filmow.addClass('d-none');
        sekcja_miejsc.removeClass('d-none');
        $(".card").each(function() {
            let link = $(this).find('a').attr('href');
            let linkParams = new URLSearchParams(link);
            let filmId = linkParams.get('film');

            if(filmId == film) {
                console.log("Film ID matches: " + filmId);
                console.log("Film Title: " + $(this).find('.card-title').text());
                wybarny_film.text($(this).find('.card-title').text());
            }
        })
    }
});