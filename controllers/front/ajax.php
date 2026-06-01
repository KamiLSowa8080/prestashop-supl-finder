<?php
if (!defined('_PS_VERSION_')) { exit; }

class Supl_FinderAjaxModuleFrontController extends ModuleFrontController
{
    public $ajax = true;

    public function initContent()
    {
        parent::initContent();

        $action = Tools::getValue('action');

        switch ($action) {
            case 'filter':
                $this->handleFilter();
                break;

            default:
                die(json_encode([
                    'success' => false,
                    'error'   => 'Nieznana akcja',
                ]));
        }
    }

    private function handleFilter()
    {
        // inputy

        $cel        = pSQL(Tools::getValue('cel'));
        $detail     = pSQL(Tools::getValue('detail'));
        $przedtren  = pSQL(Tools::getValue('przedtren'));
        $tier       = pSQL(Tools::getValue('tier'));

        // mapy

        $celMap = [
            'silownia' => 'cel_silownia = 1',
            'vege'     => 'cel_vege = 1',
            'zdrowie'  => 'cel_zdrowie = 1',
        ];

        $detailMap = [
            'sila'     => 'typ_sila = 1',
            'masa'     => 'typ_masa = 1',
            'aktywny'  => 'jest_aktywny = 1',
            'cert'     => 'ma_certyfikat = 1',
            'organik'  => 'jest_organiczny = 1',
        ];

        // glowne filtry

        $where = ['aktywny = 1'];

        if (isset($celMap[$cel])) {
            $where[] = $celMap[$cel];
        }

        if (isset($detailMap[$detail])) {
            $where[] = $detailMap[$detail];
        }

        // jeśli user nie chce preworkout,
        if ($przedtren === 'nie') {
            $where[] = 'ma_przedtren = 0';
        }

        // tier logika

        switch ($tier) {

            // podstawowy 
            case 'basic':
                $where[] = "tier = 'basic'";
                break;

            // rozszerzony = basic + extended
            case 'extended':
                $where[] = "tier IN ('basic', 'extended')";
                break;

            // premium
            case 'premium':
                $where[] = "tier IN ('basic', 'extended', 'premium')";
                break;
        }

        // query

        $sql = '
            SELECT
                id,
                id_product,
                nazwa,
                opis,
                cena,
                zdjecie,
                tier,
                ma_certyfikat,
                jest_vege,
                ma_przedtren
            FROM `' . _DB_PREFIX_ . 'supl_produkty`
            WHERE ' . implode(' AND ', $where) . '
            ORDER BY cena ASC
            LIMIT 20
        ';

        $rows = Db::getInstance()->executeS($sql);

        // preworkout osobno

        if ($przedtren === 'tak') {

            $preWhere = [
                'aktywny = 1',
                'ma_przedtren = 1',
                "tier != 'premium'",
            ];

            if (isset($celMap[$cel])) {
                $preWhere[] = $celMap[$cel];
            }

            $sqlPre = '
                SELECT
                    id,
                    id_product,
                    nazwa,
                    opis,
                    cena,
                    zdjecie,
                    tier,
                    ma_certyfikat,
                    jest_vege,
                    ma_przedtren
                FROM `' . _DB_PREFIX_ . 'supl_produkty`
                WHERE ' . implode(' AND ', $preWhere) . '
                ORDER BY cena ASC
                LIMIT 5
            ';

            $preRows = Db::getInstance()->executeS($sqlPre);

            //duplikaty
            $existingIds = array_column($rows, 'id');

            foreach ($preRows as $pre) {

                if (!in_array($pre['id'], $existingIds)) {
                    $rows[] = $pre;
                }
            }
        }

        // JSON

        $products = [];

        foreach ($rows as $row) {

            $imageUrl = '';

            // jeśli produkt Presty istnieje
            if (!empty($row['id_product'])) {

                // pobierz okładkę produktu
                $cover = Product::getCover((int)$row['id_product']);

                // jeśli produkt ma zdjęcie
                if (!empty($cover['id_image'])) {

                    $imageUrl = $this->context->link->getImageLink(
                        $row['nazwa'],
                        $cover['id_image'],
                        'medium_default'
                    );
                }
            }

            $products[] = [

                'id'            => (int)$row['id'],
                'nazwa'         => $row['nazwa'],

                'cena' => number_format(
                    (float)$row['cena'],
                    2,
                    ',',
                    ' '
                ) . ' zł',

                'tier'          => $row['tier'],
                'ma_certyfikat' => (bool)$row['ma_certyfikat'],
                'jest_vege'     => (bool)$row['jest_vege'],

                // zdjęcie z PrestaShop
                'zdjecie' => $imageUrl,

                // link do produktu
                'url' => !empty($row['id_product'])
                    ? $this->context->link->getProductLink(
                        (int)$row['id_product']
                    )
                    : '#',
            ];
        }

        die(json_encode([
            'success'  => true,
            'count'    => count($products),
            'products' => $products,
        ]));
    }
}
