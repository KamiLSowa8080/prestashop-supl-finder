<?php

if (!defined('_PS_VERSION_')) { exit; }

class Supl_Finder extends Module
{
    public function __construct()
    {
        $this->name    = 'supl_finder';
        $this->version = '1.2.3';
        $this->author  = 'Kamil Sowa';

        parent::__construct();

        $this->displayName = $this->l('Supplement Finder – Chat');
        $this->description = $this->l('Chat-doradca do suplementów');
    }

    // ── INSTALL ──────────────────────────────────────────────────────────────

    public function install()
    {
        return parent::install()
            && $this->registerHook('displayFooter')
            && $this->registerHook('actionFrontControllerSetMedia');
    }

    public function uninstall()
    {
        return parent::uninstall();
    }

    public function hookActionFrontControllerSetMedia()
    {
        $this->context->controller->addCSS(
            $this->_path . 'views/css/supl_finderv4.css'
        );
        $this->context->controller->addJS(
            $this->_path . 'views/js/supl_finder.js'
        );

        Media::addJsDef([
            'suplFinder' => [
                'ajaxUrl' => $this->context->link->getModuleLink(
                    'supl_finder', 'ajax', [], true
                ),
            ],
        ]);
    }

    //hook displayFooter pojawia się na każdej stronie
    public function hookDisplayFooter($params)
    {
        return $this->display(__FILE__, 'views/templates/front/supl_finder.tpl');
    }
}
