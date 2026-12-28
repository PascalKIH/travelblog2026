
export function initScrollGuard() {
    const reports = Array.from(
        document.querySelectorAll(
            '#journey-content > .destination'
        )
    );

    if (reports.length === 0) return;

    const navbar = document.querySelector('.navbar');

    const PAUSE_MS = 100;
    const EPSILON = 0.5;
    const MOBILE_SCROLL_FACTOR = 2.5;
    let lock = null;
    let bypass = null;
    let idleTimer = null;
    let touchY = null;
    let gestureId = 0;

    document.documentElement.style.scrollBehavior = 'auto';

    const hint = document.createElement('div');
    hint.className = 'scroll-guard-hint';
    hint.setAttribute('role', 'status');
    hint.setAttribute('aria-live', 'polite');

    document.body.appendChild(hint);

    function clampScroll(y) {
        const max = Math.max(
            0,
            document.documentElement.scrollHeight -
            window.innerHeight
        );

        return Math.max(0, Math.min(max, y));
    }

    // Tatsächliche sichtbare Grenzen der Berichte
    function getLimits() {
        const navbarHeight =
            navbar?.getBoundingClientRect().height ?? 0;

        return reports.map(report => {
            const rect = report.getBoundingClientRect();

            const top = rect.top + window.scrollY;
            const bottom = rect.bottom + window.scrollY;

            return {
                name: report.id,

                // Anfang direkt unter der Navbar
                start: top - window.innerHeight,

                // Ende am unteren Bildschirmrand
                end: bottom - window.innerHeight,

                // Nur sperren, wenn danach
                // eine weitere Kartenfahrt folgt
                hasNextMap:
                    report.nextElementSibling?.classList
                        .contains('journey-track') ?? false
            };
        });
    }

    function hideHint() {
        hint.classList.remove('is-visible');
    }

    function scheduleHint() {
        clearTimeout(idleTimer);

        idleTimer = setTimeout(() => {
            if (!lock) return;

            lock.ready = true;

            hint.textContent = lock.direction > 0
                ? '↓ Scrolle nach unten, um weiterzugehen'
                : '↑ Scrolle nach oben, um weiterzugehen';

            hint.classList.toggle(
                'is-bottom',
                lock.direction > 0
            );

            hint.classList.toggle(
                'is-top',
                lock.direction < 0
            );

            hint.classList.add('is-visible');
        }, PAUSE_MS);
    }

    function setPosition(y) {
        window.scrollTo({
            top: clampScroll(y),
            behavior: 'instant'
        });
    }

    function findBoundary(from, to) {
        const direction = Math.sign(to - from);
        const matches = [];

        for (const report of getLimits()) {

            if (direction > 0) {

                // Karte -> HTML:
                // Wenn ein sehr großer Scrollschritt
                // den Bericht überspringen würde,
                // am Berichtseingang landen.
                // KEINE Sperre auslösen.
                if (
                    from < report.start - EPSILON &&
                    to > report.end + EPSILON
                ) {
                    matches.push({
                        type: 'entry',
                        y: report.start
                    });
                }

                // HTML -> nächste Karte:
                // Nur sperren, wenn wir uns
                // bereits im Bericht befinden.
                else if (
                    report.hasNextMap &&
                    from >= report.start - EPSILON &&
                    from <= report.end + EPSILON &&
                    to > report.end + EPSILON &&
                    bypass?.id !== `${report.name}:down`
                ) {
                    matches.push({
                        type: 'exit',
                        id: `${report.name}:down`,
                        direction: 1,
                        y: report.end
                    });
                }
            }

            else if (direction < 0) {

                // Karte -> HTML von unten:
                // Auch hier KEINE Sperre.
                if (
                    from > report.end + EPSILON &&
                    to < report.start - EPSILON
                ) {
                    matches.push({
                        type: 'entry',
                        y: report.end
                    });
                }

                // HTML -> vorherige Karte
                else if (
                    from <= report.end + EPSILON &&
                    from >= report.start - EPSILON &&
                    to < report.start - EPSILON &&
                    bypass?.id !== `${report.name}:up`
                ) {
                    matches.push({
                        type: 'exit',
                        id: `${report.name}:up`,
                        direction: -1,
                        y: report.start
                    });
                }
            }
        }

        // Bei mehreren Übergängen den
        // nächstgelegenen zuerst behandeln.
        matches.sort((a, b) =>
            direction > 0
                ? a.y - b.y
                : b.y - a.y
        );

        return matches[0] ?? null;
    }

    function move(delta, isTouch = false) {
        if (!delta) return;

        const direction = Math.sign(delta);

        // Bereits am Berichtsausgang gesperrt
        if (lock) {

            // Zurück in den Bericht ist erlaubt.
            if (direction === -lock.direction) {
                lock = null;
                bypass = null;

                clearTimeout(idleTimer);
                hideHint();
            }

            // Nach Scrollpause darf eine neue
            // Bewegung den Übergang freigeben.
            else if (
                lock.ready &&
                (
                    !isTouch ||
                    gestureId !== lock.gestureId
                )
            ) {
                bypass = {
                    id: lock.id,
                    y: lock.y
                };

                lock = null;

                clearTimeout(idleTimer);
                hideHint();
            }

            // Weiterhin vollständig gesperrt
            else {
                scheduleHint();
                return;
            }
        }

        const from = window.scrollY;

        // Freigegebene Grenze erst nach
        // genügend Abstand wieder aktivieren.
        if (
            bypass &&
            Math.abs(from - bypass.y) > 20
        ) {
            bypass = null;
        }

        const to = clampScroll(from + delta);

        const boundary = findBoundary(from, to);

        if (boundary) {

            // Genau an der Grenze stoppen,
            // BEVOR man darüber hinaus scrollt.
            setPosition(boundary.y);

            if (boundary.type === 'exit') {
                lock = {
                    ...boundary,
                    ready: false,
                    gestureId
                };

                bypass = null;
                hideHint();
                scheduleHint();
            }
        }

        else {
            // Normale Bewegung innerhalb
            // der Karte oder des HTML-Berichts.
            setPosition(to);
        }
    }

    // Mausrad und Touchpad
    window.addEventListener('wheel', event => {
        if (event.ctrlKey) return;
        if (event.deltaY === 0) return;

        event.preventDefault();

        const multiplier =
            event.deltaMode === 1 ? 16 :
            event.deltaMode === 2
                ? window.innerHeight
                : 1;

        move(event.deltaY * multiplier);

    }, {
        passive: false,
        capture: true
    });

    // Touchstart
    window.addEventListener('touchstart', event => {
        if (event.touches.length !== 1) return;

        gestureId++;
        touchY = event.touches[0].clientY;

    }, {
        passive: true
    });

    // Touchbewegung
    window.addEventListener('touchmove', event => {
        if (
            touchY === null ||
            event.touches.length !== 1
        ) return;

        const y = event.touches[0].clientY;
        const delta = touchY - y;

        touchY = y;

        if (!event.cancelable) return;

        event.preventDefault();
        move(delta * MOBILE_SCROLL_FACTOR, true);

    }, {
        passive: false,
        capture: true
    });

    for (const name of ['touchend', 'touchcancel']) {
        window.addEventListener(name, () => {
            touchY = null;
        });
    }

    // Tastatur
    window.addEventListener('keydown', event => {
        if (
            event.ctrlKey ||
            event.altKey ||
            event.metaKey
        ) return;

        if (
            event.target instanceof HTMLElement &&
            (
                event.target.isContentEditable ||
                event.target.closest(
                    'input, textarea, select, button, [contenteditable]'
                )
            )
        ) return;

        const page = window.innerHeight * 0.85;

        const deltas = {
            ArrowDown: 80,
            ArrowUp: -80,
            PageDown: page,
            PageUp: -page,
            Home: -window.scrollY,
            End:
                document.documentElement.scrollHeight -
                window.innerHeight -
                window.scrollY
        };

        const delta = event.key === ' '
            ? (event.shiftKey ? -page : page)
            : deltas[event.key];

        if (!Number.isFinite(delta)) return;

        event.preventDefault();
        move(delta);

    }, {
        capture: true
    });

    console.log(
        `ScrollGuard aktiv: ${reports.length} HTML-Berichte`
    );
}
