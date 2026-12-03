$(document).ready(function () {
    const params = new URLSearchParams(window.location.search);

    const rzedy = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
    const miejscaWRzedzie = 10;
    const MAX_MIEJSC = 6;

    const seanse = {
        'seans-1': { nazwa: '12:00', sala: 'Sala 1' },
        'seans-2': { nazwa: '16:00', sala: 'Sala 2' },
        'seans-3': { nazwa: '20:00', sala: 'Sala 3' }
    };

    let aktualnySeans = $('#wyborSeansu').val() || 'seans-1';
    let zajeteMiejsca = [];
    let wybraneMiejsca = [];

    let film = params.get('film');
    let seansUrl = params.get('seans');
    let sekcjaFilmow = $('#sekcja-filmow');
    let sekcjaMiejsc = $('#sekcja-miejsc');
    let wybarnyFilm = $('#wybranyFilm');
    let wybarnySeans = $('#wybranaGodzina');
    let poleWybranychMiejsc = $('#wybraneMiejsca');
    let liczbaWybranychMiejsc = $('#liczba');

    function generujLosoweZajete() {
        const losowe = [];
        for (let r = 0; r < rzedy.length; r++) {
            for (let m = 1; m <= miejscaWRzedzie; m++) {
                if (Math.random() < 0.2) {
                    losowe.push(rzedy[r] + m);
                }
            }
        }
        return losowe;
    }

    function wczytajZajeteDlaSeansu(idSeansu) {
        zajeteMiejsca = generujLosoweZajete();
    }

    function aktualizujPodsumowaniePodstawowe() {
        poleWybranychMiejsc.text(wybraneMiejsca.length ? wybraneMiejsca.join(', ') : 'brak');
        liczbaWybranychMiejsc.text(wybraneMiejsca.length);
    }

    function rysujSale() {
        $('#sala').empty();
        $('#sala').css('max-width', '520px');
        $('#nazwaSali').text(seanse[aktualnySeans].sala);

        for (let r = 0; r < rzedy.length; r++) {
            const literaRzedu = rzedy[r];
            let wierszHtml = '<div class="d-flex align-items-center justify-content-center gap-1 w-100">';

            wierszHtml += '<span class="fw-bold me-2" style="width: 20px;">' + literaRzedu + '</span>';

            for (let m = 1; m <= miejscaWRzedzie; m++) {
                const idMiejsca = literaRzedu + m;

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

        $('.miejsce').off('click').on('click', function () {
            if ($(this).hasClass('zajete')) {$('#komunikat').html('<div class="alert alert-danger py-2">To miejsce jest już zajęte.</div>');
                return;
            }

            const kod = $(this).data('miejsce');

            if ($(this).hasClass('wybrane')) {$(this)
                    .removeClass('wybrane bg-warning text-dark')
                    .addClass('wolne bg-success text-white');
                wybraneMiejsca = wybraneMiejsca.filter(item => item !== kod);
                $('#komunikat').empty();
            } else {
                if (wybraneMiejsca.length >= MAX_MIEJSC) {
                    $('#komunikat').html('<div class="alert alert-warning py-2">Możesz wybrać maksymalnie ' + MAX_MIEJSC + ' miejsc naraz!</div>');
                    return;
                }
                $(this)
                    .removeClass('wolne bg-success text-white')
                    .addClass('wybrane bg-warning text-dark');
                wybraneMiejsca.push(kod);
                $('#komunikat').empty();
            }

            aktualizujPodsumowaniePodstawowe();
        });
    }

    $('#wyborSeansu').on('change', function () {
        aktualnySeans = $(this).val();
        wybraneMiejsca = [];
        $('#komunikat').empty();
        wczytajZajeteDlaSeansu(aktualnySeans);
        rysujSale();
        aktualizujPodsumowaniePodstawowe();
    });

    if (film && seansUrl) {
        sekcjaFilmow.addClass('d-none');
        sekcjaMiejsc.removeClass('d-none');

        $('.card a').each(function () {
            let link = $(this).attr('href');
            let linkParams = new URLSearchParams(link);

            if (linkParams.get('film') == film && linkParams.get('seans') == seansUrl) {
                wybarnyFilm.text($(this).closest('.card').find('.card-title').text());
                wybarnySeans.text($(this).text());
            }
        });

        wczytajZajeteDlaSeansu(aktualnySeans);
        rysujSale();
        aktualizujPodsumowaniePodstawowe();
    }

    let typyBiletow = {};

    function cenaBazowaMiejsca(kodMiejsca) {
        const rzad = kodMiejsca.charAt(0);
        return (rzad === 'G' || rzad === 'H') ? 35 : 25;
    }

    function obliczCeneBiletu(kodMiejsca, typ) {
        const bazowa = cenaBazowaMiejsca(kodMiejsca);
        return typ === 'ulgowy' ? bazowa * 0.7 : bazowa;
    }

    function formatKwota(kwota) {
        return kwota.toFixed(2).replace('.', ',') + ' zł';
    }

    function aktualizujPodsumowanie() {
        poleWybranychMiejsc.text(wybraneMiejsca.length ? wybraneMiejsca.join(', ') : 'brak');
        liczbaWybranychMiejsc.text(wybraneMiejsca.length);

        const $listaBiletow = $('#listaBiletow');
        const $szczegoly = $('#szczegolyCeny');
        $listaBiletow.empty();
        $szczegoly.empty();

        let suma = 0;

        wybraneMiejsca.forEach(function (kod) {
            if (!typyBiletow[kod]) {
                typyBiletow[kod] = 'normalny';
            }

            const typ = typyBiletow[kod];
            const cena = obliczCeneBiletu(kod, typ);
            suma += cena;

            const selectHtml = `
                <div class="d-flex align-items-center justify-content-between bg-dark p-2 rounded mb-2">
                    <span>Miejsce <strong>${kod}</strong> (${cenaBazowaMiejsca(kod)} zł baz.)</span>
                    <select class="form-select form-select-sm w-auto typ-biletu-select" data-miejsce="${kod}">
                        <option value="normalny" ${typ === 'normalny' ? 'selected' : ''}>normalny</option>
                        <option value="ulgowy" ${typ === 'ulgowy' ? 'selected' : ''}>ulgowy (-30%)</option>
                    </select>
                </div>
            `;
            $listaBiletow.append(selectHtml);

            $szczegoly.append(
                `<li class="list-group-item">${kod} – ${typ} – ${formatKwota(cena)}</li>`
            );
        });

        $('#cena').text(suma.toFixed(2).replace('.', ','));

        $('.typ-biletu-select').off('change').on('change', function () {
            const kod = $(this).data('miejsce');
            typyBiletow[kod] = $(this).val();
            aktualizujPodsumowanie();
        });
    }

    function kluczZajetych(idSeansu) {
        return 'kinomax_zajete_' + idSeansu;
    }

    function kluczRezerwacji(idSeansu) {
        return 'kinomax_rezerwacje_' + idSeansu;
    }

    function wczytajZajeteDlaSeansu(idSeansu) {
        const zapisane = localStorage.getItem(kluczZajetych(idSeansu));
        if (zapisane !== null) {
            zajeteMiejsca = JSON.parse(zapisane);
        } else {
            zajeteMiejsca = generujLosoweZajete();
            localStorage.setItem(kluczZajetych(idSeansu), JSON.stringify(zajeteMiejsca));
        }
    }

    function walidujFormularz() {
        const imie = $('#imie').val().trim();
        const nazwisko = $('#nazwisko').val().trim();
        const email = $('#email').val().trim();
        const telefon = $('#telefon').val().trim();

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const telefonRegex = /^\d{9}$/;

        if (imie.length < 2) {
            return 'Podaj poprawne imię (min. 2 znaki).';
        }
        if (nazwisko.length < 2) {
            return 'Podaj poprawne nazwisko (min. 2 znaki).';
        }
        if (!emailRegex.test(email)) {
            return 'Podaj poprawny adres e-mail.';
        }
        if (!telefonRegex.test(telefon)) {
            return 'Numer telefonu musi składać się dokładnie z 9 cyfr.';
        }
        if (wybraneMiejsca.length === 0) {
            return 'Wybierz przynajmniej jedno wolne miejsce.';
        }
        return null;
    }

    $('#formularzRezerwacji').on('submit', function (e) {
        e.preventDefault();
        $('#komunikat').empty();

        const blad = walidujFormularz();
        if (blad) {
            $('#komunikat').html('<div class="alert alert-danger py-2">' + blad + '</div>');
            return;
        }

        const imie = $('#imie').val().trim();
        const nazwisko = $('#nazwisko').val().trim();
        const email = $('#email').val().trim();
        const telefon = $('#telefon').val().trim();

        let suma = 0;
        const pozycje = wybraneMiejsca.map(function (kod) {
            const typ = typyBiletow[kod] || 'normalny';
            const cena = obliczCeneBiletu(kod, typ);
            suma += cena;
            return { miejsce: kod, typ: typ, cena: cena };
        });

        wybraneMiejsca.forEach(function (kod) {
            if (!zajeteMiejsca.includes(kod)) {
                zajeteMiejsca.push(kod);
            }
        });
        localStorage.setItem(kluczZajetych(aktualnySeans), JSON.stringify(zajeteMiejsca));

        const istniejaceRezerwacje = JSON.parse(localStorage.getItem(kluczRezerwacji(aktualnySeans)) || '[]');
        const nowaRezerwacja = {
            data: new Date().toLocaleString('pl-PL'),
            film: wybarnyFilm.text(),
            seans: aktualnySeans,
            sala: seanse[aktualnySeans].sala,
            klient: { imie, nazwisko, email, telefon },
            miejsca: pozycje,
            suma: suma
        };
        istniejaceRezerwacje.push(nowaRezerwacja);
        localStorage.setItem(kluczRezerwacji(aktualnySeans), JSON.stringify(istniejaceRezerwacje));

        const listaPotwierdzenia = pozycje
            .map(p => `${p.miejsce} – ${p.typ} – ${formatKwota(p.cena)}`)
            .join('<br>');

        $('#potwierdzenie').html(`
            <div class="alert alert-success text-dark">
                <h5 class="alert-heading">Rezerwacja potwierdzona!</h5>
                <p class="mb-1"><strong>Klient:</strong> ${imie} ${nazwisko} (${email}, tel. ${telefon})</p>
                <p class="mb-1"><strong>Seans:</strong> ${aktualnySeans} (${seanse[aktualnySeans].sala})</p>
                <p class="mb-1"><strong>Miejsca:</strong><br>${listaPotwierdzenia}</p>
                <p class="mb-0"><strong>Razem zapłacono:</strong> ${formatKwota(suma)}</p>
            </div>
        `);

        wybraneMiejsca = [];
        typyBiletow = {};
        rysujSale();
        aktualizujPodsumowanie();
        this.reset();
    });
});