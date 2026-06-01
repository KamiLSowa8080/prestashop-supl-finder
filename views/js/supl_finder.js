
(function () {
    'use strict';

   var STEPS = {

    cel: {
        id: 'cel',
        question: 'Hej! 👋 Jaki jest twój główny cel?',
        options: [
            { value: 'silownia', label: '🏋️ Siłownia / Sport' },
            { value: 'vege',     label: '🌱 Dieta vege / Roślinna' },
            { value: 'zdrowie',  label: '❤️ Ogólne zdrowie' },
        ],
        next: function (val) {
            if (val === 'silownia') return 'detail_silownia';
            if (val === 'vege')     return 'detail_vege';
            return 'detail_zdrowie';
        },
    },

    detail_silownia: {
        id: 'detail',
        question: 'Na czym ci zależy?',
        options: [
            { value: 'sila', label: '💪 Siła' },
            { value: 'masa', label: '📈 Masa mięśniowa' },
        ],
        next: function () { return 'przedtren'; },
    },

    przedtren: {
        id: 'przedtren',
        question: 'Czy stosujesz przedtreningówkę?',
        options: [
            { value: 'tak', label: '⚡ Tak, chcę pre-workout' },
            { value: 'nie', label: '🙅 Nie, bez przedtreningówki' },
        ],
        next: function () { return 'tier'; },
    },

    detail_vege: {
        id: 'detail',
        question: 'Czy jesteś aktywny fizycznie?',
        options: [
            { value: 'aktywny', label: '🏃 Tak, trenuję regularnie' },
            { value: 'cert',    label: ' Nie trenuję' },
        ],
        next: function () { return 'tier'; },
    },

    detail_zdrowie: {
        id: 'detail',
        question: 'Co jest dla ciebie ważne?',
        options: [
            { value: 'aktywny', label: '🏃 Jestem aktywny, chcę wsparcie' },
            { value: 'organik', label: '🌿 Preferuję organiczne produkty' },
        ],
        next: function () { return 'tier'; },
    },

    tier: {
        id: 'tier',
        question: 'Jaki zestaw cię interesuje?',
        options: [
            { value: 'basic',    label: '🟢 Podstawowy - kreatyna i białko' },
            { value: 'extended', label: '🟡 Rozszerzony - pełne wsparcie' },
            { value: 'premium',  label: '🔴 Premium - kompleksowy zestaw' },
        ],
        next: function () { return null; },
    },
};


    var answers     = {};   // zebrane odpowiedzi
    var currentStep = null; // ID aktualnego kroku
    var chatStarted = false;

    var $ = function (id) { return document.getElementById(id); };

    function sfChat()    { return $('sf-chat'); }
    function sfResults() { return $('sf-results'); }
    function sfLoader()  { return $('sf-loader'); }
    function sfGrid()    { return $('sf-grid'); }

    function esc(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function scrollChat() {
        var c = sfChat();
        c.scrollTop = c.scrollHeight;
    }


    // Dodaje wiadomość bota
    function botMsg(text) {
        var el = document.createElement('div');
        el.className = 'sf-msg sf-msg--bot';
        el.innerHTML = '<span class="sf-avatar">💊</span><p>' + esc(text) + '</p>';
        sfChat().appendChild(el);
        scrollChat();
        // animacja dodaj klasę w następnej klatce
        requestAnimationFrame(function () {
            requestAnimationFrame(function () { el.classList.add('sf-msg--in'); });
        });
    }

    // Dodaje wiadomość użytkownika  po prawej
    function userMsg(text) {
        var el = document.createElement('div');
        el.className = 'sf-msg sf-msg--user';
        el.innerHTML = '<p>' + esc(text) + '</p>';
        sfChat().appendChild(el);
        scrollChat();
        requestAnimationFrame(function () {
            requestAnimationFrame(function () { el.classList.add('sf-msg--in'); });
        });
    }

    // Renderuje rząd przyciskow
    function renderChips(step) {
        var wrap = document.createElement('div');
        wrap.className = 'sf-chips';

        step.options.forEach(function (opt) {
            var btn = document.createElement('button');
            btn.className    = 'sf-chip';
            btn.textContent  = opt.label;
            btn.dataset.value = opt.value;

            btn.addEventListener('click', function () {
                onChipClick(step, opt, wrap);
            });

            wrap.appendChild(btn);
        });

        sfChat().appendChild(wrap);
        scrollChat();

        requestAnimationFrame(function () {
            requestAnimationFrame(function () { wrap.classList.add('sf-chips--in'); });
        });
    }

    // Odpala krok po kroku
    function askStep(stepId) {
        var step = STEPS[stepId];
        if (!step) { return; }

        currentStep = stepId;
        botMsg(step.question);

        //  delay przed chipami bardziej naturalne
        setTimeout(function () { renderChips(step); }, 300);
    }

    // Obsługa kliknięcia chipa
    function onChipClick(step, opt, wrap) {
        // Zapisz odpowiedź
        answers[step.id] = opt.value;

        // zablokuj wszystkie chipy w tym rzędzie
        wrap.querySelectorAll('.sf-chip').forEach(function (b) {
            b.disabled = true;
            b.classList.toggle('sf-chip--selected', b.dataset.value === opt.value);
        });

        // pokaż co wybrał użytkownik
        userMsg(opt.label);

        var sep = document.createElement('div');
        sep.className = 'sf-separator';
        sfChat().appendChild(sep);

        //oblicz następny krok
        var nextId = step.next ? step.next(opt.value) : null;

        if (nextId) {
            //nextstep
            setTimeout(function () { askStep(nextId); }, 500);
        } else {
            //koniec kroków pobierz wyniki
            setTimeout(function () { fetchResults(); }, 500);
        }
    }

    //  AJAX 

    async function fetchResults() {
        botMsg('Szukam dla ciebie dopasowanych suplementów... ✨');
        sfLoader().style.display = 'flex';

        // URL z PHP przez Media::addJsDef()
        var url = (window.suplFinder && window.suplFinder.ajaxUrl)
            ? window.suplFinder.ajaxUrl
            : '/module/supl_finder/ajax';

        // zbuduj parametry z zebranych odpowiedzi
        var params = new URLSearchParams({
            action: 'filter',
            cel:    answers.cel    || '',
            detail: answers.detail || '',
            przedtren: answers.przedtren || '',
            tier:   answers.tier   || '',
        });

        try {
            var response = await fetch(url + '?' + params.toString(), {
                headers: { 'X-Requested-With': 'XMLHttpRequest' },
            });

            if (!response.ok) {
                throw new Error('HTTP ' + response.status);
            }

            var data = await response.json();
            showResults(data.products || []);

        } catch (err) {
            console.error('SuplFinder AJAX error:', err);
            // Fallback — pokaż mock jeśli AJAX nie działa
            showResults(getMockProducts());
        } finally {
            sfLoader().style.display = 'none';
        }
    }

    // wyniki

    function showResults(products) {
        var label = $('sf-results-label');

        if (products.length === 0) {
            label.textContent = 'Nie znaleziono produktów — spróbuj inne kryteria.';
        } else {
            label.textContent = 'Znaleziono ' + products.length + ' '
                + pluralPL(products.length) + ':';
        }

        sfGrid().innerHTML = '';

        products.forEach(function (p, i) {
            var card = buildCard(p, i);
            sfGrid().appendChild(card);
        });

        sfResults().style.display = 'block';
        sfResults().scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    function buildCard(p, index) {
        var badges = '';
        if (p.jest_vege) {
            badges += '<span class="sf-badge sf-badge--vege">🌱 Vege</span>';
        }

        var tierEmoji = { basic: '🟢', extended: '🟡', premium: '🔴' };
        var imgContent = p.zdjecie
            ? '<img src="' + esc(p.zdjecie) + '" alt="' + esc(p.nazwa) + '" loading="lazy">'
            : '<span class="sf-card__emoji">' + (tierEmoji[p.tier] || '💊') + '</span>';

        var card = document.createElement('a');
        card.className = 'sf-card';
        card.href = p.url || '#';
        card.target = '_self';
        card.style.animationDelay = (index * 80) + 'ms';

        card.innerHTML =
            '<div class="sf-card__img">' + imgContent + badges + '</div>' +
            '<div class="sf-card__body">' +
                '<p class="sf-card__name">' + esc(p.nazwa) + '</p>' +
                '<p class="sf-card__price">' + esc(p.cena) + '</p>' +
            '</div>';

        return card;
    }

    // ── HELPERS ───────────────────────────────────────────────────────────────

    // Poprawna odmiana polska: 1 produkt / 2-4 produkty / 5+ produktów
    function pluralPL(n) {
        if (n === 1) return 'produkt';
        if (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) return 'produkty';
        return 'produktów';
    }

    // Mock na wypadek braku bazy / błędu AJAX
    function getMockProducts() {
        return [
            { nazwa: 'Kreatyna Monohydrat',  opis: 'Siła i masa.',         cena: '49,99 zł', tier: 'basic',    ma_certyfikat: false, jest_vege: false, zdjecie: '' },
            { nazwa: 'Whey Protein 2kg',     opis: 'Białko po treningu.',   cena: '129,99 zł', tier: 'extended', ma_certyfikat: true,  jest_vege: false, zdjecie: '' },
            { nazwa: 'Stack Premium',        opis: 'Kompleksowy zestaw.',   cena: '219,99 zł', tier: 'premium',  ma_certyfikat: true,  jest_vege: false, zdjecie: '' },
        ];
    }

    // ── INIT CHATU ────────────────────────────────────────────────────────────

    function initChat() {
        answers     = {};
        currentStep = null;

        sfChat().innerHTML        = '';
        sfResults().style.display = 'none';
        sfLoader().style.display  = 'none';

        // Zacznij od pierwszego kroku
        setTimeout(function () { askStep('cel'); }, 200);
    }

    // ── BUBBLE TOGGLE ─────────────────────────────────────────────────────────

    function initBubble() {
        var bubble = $('sf-bubble');
        var panel  = $('sf-panel');

        if (!bubble || !panel) { return; }

        bubble.addEventListener('click', function () {
            var isOpen = panel.classList.contains('sf-panel--open');

            bubble.classList.toggle('sf-bubble--open');
            panel.classList.toggle('sf-panel--open');
            panel.setAttribute('aria-hidden', isOpen ? 'true' : 'false');

            // Zainicjuj chat tylko przy pierwszym otwarciu
            if (!isOpen && !chatStarted) {
                chatStarted = true;
                initChat();
            }
        });

        // Przycisk restart wewnątrz panelu
        var resetBtn = $('sf-reset');
        if (resetBtn) {
            resetBtn.addEventListener('click', function () {
                chatStarted = true; // zostaje true, bo panel otwarty
                initChat();
            });
        }

        // Przycisk "Szukaj ponownie" po wynikach
        var againBtn = $('sf-again');
        if (againBtn) {
            againBtn.addEventListener('click', initChat);
        }
    }

    // ── BOOT ─────────────────────────────────────────────────────────────────

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initBubble);
    } else {
        initBubble();
    }

})();
