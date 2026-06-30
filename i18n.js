const I18N = {
    en: {
        linkedin: "LinkedIn",
        twitter: "X",
        theme_toggle: "Toggle theme",
        lang_toggle: "Switch language",
        page_articles_title: "Articles",
        page_articles_subtitle: "Web Security & Pentest & Bug Bounty",
        loading_articles: "Loading articles...",
        empty_articles: "No articles published yet.",
        error_articles: "Error loading articles.",
        page_article_title: "Article",
        back: "Back",
        loading_article: "Loading article...",
        error_article_not_found: "Article not found.",
        error_back: "Back",
        toc_title: "Contents",
        read_time_fallback: "min read",
        article_card_read: "Read",
        pagination_prev: "Prev",
        pagination_next: "Next",
        pagination_page: "Page",
        new_badge: "NEW",
        view_all_articles: "View all articles",
        page_all_articles_title: "All articles",
        page_all_articles_subtitle: "Full archive",
        about_title: "whoami",
        about_role: "Pentest · Bug Bounty",
        about_bio: "I'm Gustavo, a penetration tester specializing in web application security, with knowledge in AI and Infrastructure, and with experience also in bug bounty programs.",
        about_lbl_skills: "skills",
        about_lbl_experience: "experience",
        about_lbl_highlights: "highlights",
        about_lbl_contact: "social",
        hint_articles: "articles",
        hint_about: "about",
        dot_about: "About me",
        dot_articles: "Articles",
        search_placeholder: "Search articles…",
        not_found_title: "Page not found",
        not_found_text: "This page does not exist or has been moved.",
        home: "Home"
    },
    pt: {
        linkedin: "LinkedIn",
        twitter: "X",
        theme_toggle: "Alternar tema",
        lang_toggle: "Trocar idioma",
        page_articles_title: "Artigos",
        page_articles_subtitle: "Web Security & Pentest & Bug Bounty",
        loading_articles: "Carregando artigos...",
        empty_articles: "Nenhum artigo publicado ainda.",
        error_articles: "Erro ao carregar artigos.",
        page_article_title: "Artigo",
        back: "Voltar",
        loading_article: "Carregando artigo...",
        error_article_not_found: "Artigo não encontrado.",
        error_back: "Voltar",
        toc_title: "Índice",
        read_time_fallback: "min de leitura",
        article_card_read: "Ler",
        pagination_prev: "Anterior",
        pagination_next: "Próxima",
        pagination_page: "Página",
        new_badge: "NOVO",
        view_all_articles: "Ver todos os artigos",
        page_all_articles_title: "Todos os artigos",
        page_all_articles_subtitle: "Arquivo completo",
        about_title: "whoami",
        about_role: "Pentest · Bug Bounty",
        about_bio: "Me chamo Gustavo, atualmente pentester especializado em segurança de aplicações web, com conhecimento em IA e Infraestrutura, e com experiência também em programas de bug bounty.",
        about_lbl_skills: "skills",
        about_lbl_experience: "experiência",
        about_lbl_highlights: "destaques",
        about_lbl_contact: "social",
        hint_articles: "artigos",
        hint_about: "sobre",
        dot_about: "Sobre mim",
        dot_articles: "Artigos",
        search_placeholder: "Buscar artigos…",
        not_found_title: "Página não encontrada",
        not_found_text: "Esta página não existe ou foi movida.",
        home: "Início"
    }
};

function getLang() {
    return localStorage.getItem('lang') || 'en';
}

function setLang(lang) {
    localStorage.setItem('lang', lang);
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
}

function t(key) {
    const lang = getLang();
    return (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;
}

function applyTranslations() {
    const lang = getLang();
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';

    document.querySelectorAll('[data-i18n]').forEach(el => {
        el.textContent = t(el.dataset.i18n);
    });

    document.querySelectorAll('[data-i18n-aria]').forEach(el => {
        el.setAttribute('aria-label', t(el.dataset.i18nAria));
    });

    const langLabel = document.querySelector('.lang-toggle .lang-label');
    if (langLabel) langLabel.textContent = lang === 'en' ? 'EN' : 'PT';
}

function toggleLang() {
    const next = getLang() === 'en' ? 'pt' : 'en';
    setLang(next);
    applyTranslations();
    document.dispatchEvent(new CustomEvent('langchange', { detail: { lang: next } }));
}

function initThemeAndLang() {
    if (localStorage.getItem('theme') === 'dark') {
        document.body.setAttribute('data-theme', 'dark');
        const icon = document.getElementById('theme-icon');
        if (icon) icon.className = 'fas fa-sun';
    }
    applyTranslations();
}
