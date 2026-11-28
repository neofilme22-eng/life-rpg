// ============================================================
// ===== PUNTITOS DE AVISO EN EL MENÚ =====
// Un punto junto al nombre de la pestaña (y sobre el botón del menú en el
// móvil) avisa que hay algo para ver:
//  - Eventos:   hay un evento sorpresa activo.
//  - Historia:  hay capítulos abiertos que todavía no leíste.
//  - Contactos: hay alguien a quien ya te toca contactar.
//  - Trofeos:   desbloqueaste un trofeo que todavía no viste.
//  - Metas:     una meta se venció y todavía no entraste a verla.
// Los de Eventos, Historia y Contactos se calculan solos y se apagan cuando
// resolvés lo pendiente. Los de Trofeos y Metas se apagan al abrir la pestaña.
// ============================================================

function setTabAlert(tabId, on) {
    var nodes = document.querySelectorAll('[onclick*="' + tabId + '"]');
    for (var i = 0; i < nodes.length; i++) {
        if (on) nodes[i].classList.add('has-alert'); else nodes[i].classList.remove('has-alert');
    }
}

function storyHasUnread() {
    return (player.dlcs || []).some(function (d) {
        return (d.opened || []).some(function (id) { return (d.read || []).indexOf(id) === -1; });
    });
}

function contactsHaveDue() {
    return typeof getOverdueContacts === 'function' && getOverdueContacts().length > 0;
}

// Trofeos vistos: en partidas viejas se toman como vistos los que ya tenías
function trophiesSeenEnsure() {
    if (!player.trophiesSeen) player.trophiesSeen = (player.trophies || []).slice();
    return player.trophiesSeen;
}
function trophiesHaveUnseen() {
    var seen = trophiesSeenEnsure();
    return (player.trophies || []).some(function (id) { return seen.indexOf(id) === -1; });
}
function markTrophiesSeen() {
    var seen = trophiesSeenEnsure();
    if ((player.trophies || []).every(function (id) { return seen.indexOf(id) !== -1; })) return;
    player.trophiesSeen = (player.trophies || []).slice();
    saveGame();
}

// Metas vencidas: el plazo ya pasó y todavía no entraste a Metas para verlas.
// (En partidas viejas, las que ya estaban vencidas cuentan como vistas.)
function bossesAlertInit() {
    if (player.bossesAlertInit) return;
    (player.bosses || []).forEach(function (b) { if (b.vencido) b.vencidoSeen = true; });
    player.bossesAlertInit = true;
}
function bossesHaveOverdue() {
    bossesAlertInit();
    var now = new Date();
    return (player.bosses || []).some(function (b) {
        return !b.defeated && !b.vencidoSeen && b.deadline && new Date(b.deadline) < now;
    });
}
function markBossesSeen() {
    bossesAlertInit();
    var now = new Date(), changed = false;
    (player.bosses || []).forEach(function (b) {
        if (!b.defeated && !b.vencidoSeen && b.deadline && new Date(b.deadline) < now) { b.vencidoSeen = true; changed = true; }
    });
    if (changed) saveGame();
}

function updateTabAlerts() {
    if (typeof player === 'undefined' || !player) return;
    var flags = {
        'tab-events': !!(player.surprise && player.surprise.active),
        'tab-story': storyHasUnread(),
        'tab-contacts': contactsHaveDue(),
        'tab-trophies': trophiesHaveUnseen(),
        'tab-bosses': bossesHaveOverdue()
    };
    var any = false;
    Object.keys(flags).forEach(function (tab) {
        setTabAlert(tab, flags[tab]);
        if (flags[tab]) any = true;
    });
    // En el móvil el menú está cerrado: el punto también va sobre el botón de la hamburguesa
    var burger = document.getElementById('hamburger-btn');
    if (burger) { if (any) burger.classList.add('has-alert'); else burger.classList.remove('has-alert'); }
}

// Contactos que "se vencen" con el paso del tiempo, y al volver a la app
setInterval(updateTabAlerts, 60000);
document.addEventListener('visibilitychange', function () { if (!document.hidden) updateTabAlerts(); });
