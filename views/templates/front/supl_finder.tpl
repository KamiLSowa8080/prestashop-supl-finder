
<button class="sf-bubble" id="sf-bubble" aria-label="Dobierz suplementy">
    <span class="sf-bubble__icon">💊</span>
    <span class="sf-bubble__close">✕</span>
</button>

<div class="sf-panel" id="sf-panel" aria-hidden="true">

    {* Nagłówek panelu *}
    <div class="sf-header">
        <span class="sf-header__icon">💊</span>
        <div>
            <p class="sf-header__title">{l s='Dobierz suplementy' mod='supl_finder'}</p>
            <p class="sf-header__sub">{l s='Znajdź coś dla ciebie!' mod='supl_finder'}</p>
        </div>
        <button class="sf-reset" id="sf-reset" title="{l s='Zacznij od nowa' mod='supl_finder'}">↺</button>
    </div>

    <div class="sf-chat" id="sf-chat" role="log" aria-live="polite"></div>

    <div class="sf-loader" id="sf-loader" style="display:none">
        <span></span><span></span><span></span>
    </div>

    <div class="sf-results" id="sf-results" style="display:none">
        <p class="sf-results__label" id="sf-results-label"></p>
        <div class="sf-grid" id="sf-grid"></div>
        <button class="sf-btn-again" id="sf-again">
            {l s='Szukaj ponownie' mod='supl_finder'}
        </button>
    </div>

</div>
