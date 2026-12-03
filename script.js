$(document).ready(function() {
    const params = new URLSearchParams(window.location.search);

    let iloscMiejsc = 28;
    let rzedy = ['A', 'B', 'C', 'D'];
    let miejscaWRzedzie = 28;
    let zajeteMiejsca = ['A-1', 'A-2', 'B-3', 'C-5', 'D-7'];
    let wybraneMiejsca = [];

    let film = params.get('film');
    let seans = params.get('seans');
    let sekcjaFilmow = $('#sekcja-filmow');
    let sekcjaMiejsc = $('#sekcja-miejsc');
    let wybarnyFilm = $('#wybranyFilm');
    let wybarnySeans = $('#wybranaGodzina');
    let poleWybranychMiejsc = $('#wybraneMiejsca');
    let liczbaWybranychMiejsc = $('#liczba');
    let sumaMiejsc = 0;
    
    if(film && seans) {
        sekcjaFilmow.addClass('d-none');
        sekcjaMiejsc.removeClass('d-none');

        $('.card a').each(function() {
            let link = $(this).attr('href');
            let linkParams = new URLSearchParams(link);

            let filmWLinku = linkParams.get('film');
            let seansWLinku = linkParams.get('seans');
            
            if (filmWLinku == film && seansWLinku == seans) {
                let godzina = $(this).text();
                let tytul = $(this).closest('.card').find('.card-title').text();

                wybarnyFilm.text(tytul);
                wybarnySeans.text(godzina);
            }
        });

        for (var r = 0; r < rzedy.length; r++) {
            var literaRzedu = rzedy[r];
            var wierszHtml = '<div class="d-flex align-items-center justify-content-center gap-1">';
            
            wierszHtml += '<span class="fw-bold me-2" style="width: 20px;">' + literaRzedu + '</span>';

            for (var m = 1; m <= miejscaWRzedzie; m++) {
                var idMiejsca = literaRzedu + '-' + m;

                if (m == 15) {
                    wierszHtml += '<div style="width: 20px;"></div>';
                }

                if (zajeteMiejsca.includes(idMiejsca)) {
                    wierszHtml += '<div class="miejsce zajete bg-danger opacity-50 text-white d-flex align-items-center justify-content-center rounded-1" data-miejsce="' + idMiejsca + '">' + m + '</div>';
                } else {
                    wierszHtml += '<div class="miejsce wolne bg-success text-white d-flex align-items-center justify-content-center rounded-1" data-miejsce="' + idMiejsca + '">' + m + '</div>';
                }
            }

            wierszHtml += '<span class="fw-bold ms-2" style="width: 20px;">' + literaRzedu + '</span>';
            wierszHtml += '</div>';

            $('#sala').append(wierszHtml);
        }

       
    }
});