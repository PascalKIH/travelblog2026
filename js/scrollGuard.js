
export function initScrollGuard() {
    const sections = [
        ...document.querySelectorAll(
            '#journey-content > .destination'
        )
    ];

    const navbar = document.querySelector('.navbar');

    const IDLE_DELAY = 450;
    const RELEASE_DISTANCE = 24;

    let locked = false;
    let lockDirection = 0;
    let lockBoundary = null;
    let releasedBoundary = null;

    let idleTimer = null;
    let ready = false;
    let lastTouchY = null;

    // Hinweis erstellen
    const hint = document.createElement('div');
    hint.className = 'scroll-guard-hint';
    hint.setAttribute('role', 'status');
    hint.setAttribute('aria-live', 'polite');

    document.body.appendChild(hint);

    function navbarHeight() {
        return navbar?.getBoundingClientRect().height ?? 0;
    }

    function getBoundaries() {
        const offset = navbarHeight();

        return sections.map(section => {
            const rect = section.getBoundingClientRect();

            return {
                start: rect.top + window.scrollY - offset,
                end: rect.bottom + window.scrollY - offset
            };
        });
    }


    function hideHint() {
        hint.classList.remove('is-visible');
    }

    function showHint() {
        const down = lockDirection > 0;

        hint.textContent = down
            ? '↓ Scrolle nach unten, um weiterzugehen'
            : '↑ Scrolle nach oben, um weiterzugehen';

        hint.classList.toggle('is-bottom', down);
        hint.classList.toggle('is-top', !down);
        hint.classList.add('is-visible');
    }

    function resetIdleTimer() {
        clearTimeout(idleTimer);

        idleTimer = setTimeout(() => {
            if (locked) {
                ready = true;
                showHint();
            }
        }, IDLE_DELAY);
    }

    function lockAt(boundary, direction) {
        locked = true;
        ready = false;
        lockDirection = direction;
        lockBoundary = boundary;
        releasedBoundary = null;

        hideHint();

        window.scrollTo({
            top: boundary,
            behavior: 'instant'
        });

        resetIdleTimer();
    }

    function releaseLock() {
        locked = false;
        ready = false;

        releasedBoundary = lockBoundary;
        lockBoundary = null;

        clearTimeout(idleTimer);
        hideHint();
    }

    function move(delta) {
        if (!delta) return;

        const direction = Math.sign(delta);

        // Während der Sperre
        if (locked) {
            if (!ready) {
                resetIdleTimer();
                return;
            }

            // Nur die angezeigte Richtung erlaubt
            if (direction !== lockDirection) {
                resetIdleTimer();
                return;
            }

            // Neue Scrollbewegung: Sperre aufheben
            releaseLock();
        }

        const current = window.scrollY;

        const maxScroll =
            document.documentElement.scrollHeight -
            window.innerHeight;

        const target = Math.max(
            0,
            Math.min(maxScroll, current + delta)
        );

        // Freigegebene Grenze erst nach etwas Abstand
        // wieder aktivieren.
        if (
            releasedBoundary !== null &&
            Math.abs(current - releasedBoundary) >
                RELEASE_DISTANCE
        ) {
            releasedBoundary = null;
        }

        const boundaries = getBoundaries();


        const crossed = boundaries.flatMap(section => {
        const results = [];

        // HTML -> Karte nach oben
        if (
            direction < 0 &&
            current > section.start &&
            target <= section.start
        ) {
            results.push(section.start);
        }

        // HTML -> nächste Karte nach unten
        if (
            direction > 0 &&
            current < section.end &&
            target >= section.end
        ) {
            results.push(section.end);
        }

        return results;
    })
    .filter(boundary =>
        releasedBoundary === null ||
        Math.abs(boundary - releasedBoundary) >= 2
    )
    .sort((a, b) =>
        direction > 0 ? a - b : b - a
    );


        if (crossed.length > 0) {
            lockAt(crossed[0], direction);
            return;
        }

        window.scrollTo({
            top: target,
            behavior: 'instant'
        });
    }

    // Mausrad und Touchpad
    function onWheel(event) {
        if (event.ctrlKey) return;

        event.preventDefault();

        const multiplier =
            event.deltaMode === 1 ? 16 :
            event.deltaMode === 2 ? window.innerHeight :
            1;

        move(event.deltaY * multiplier);
    }

    // Smartphone / Tablet
    function onTouchStart(event) {
        if (event.touches.length !== 1) return;

        lastTouchY = event.touches[0].clientY;
    }

    function onTouchMove(event) {
        if (
            event.touches.length !== 1 ||
            lastTouchY === null
        ) {
            return;
        }

        const currentY = event.touches[0].clientY;
        const delta = lastTouchY - currentY;

        lastTouchY = currentY;

        if (event.cancelable) {
            event.preventDefault();
        }

        move(delta);
    }

    function onTouchEnd() {
        lastTouchY = null;
    }

    // Tastatur
    function onKeyDown(event) {
        const target = event.target;

        if (
            target instanceof HTMLElement &&
            (
                target.isContentEditable ||
                /^(INPUT|TEXTAREA|SELECT)$/.test(
                    target.tagName
                )
            )
        ) {
            return;
        }

        let delta = 0;

        switch (event.key) {
            case 'ArrowDown':
                delta = 80;
                break;
            case 'ArrowUp':
                delta = -80;
                break;
            case 'PageDown':
                delta = window.innerHeight * 0.8;
                break;
            case 'PageUp':
                delta = -window.innerHeight * 0.8;
                break;
            case ' ':
                delta = event.shiftKey
                    ? -window.innerHeight * 0.8
                    : window.innerHeight * 0.8;
                break;
            default:
                return;
        }

        event.preventDefault();
        move(delta);
    }

    window.addEventListener('wheel', onWheel, {
        passive: false
    });

    window.addEventListener('touchstart', onTouchStart, {
        passive: true
    });

    window.addEventListener('touchmove', onTouchMove, {
        passive: false
    });

    window.addEventListener('touchend', onTouchEnd);
    window.addEventListener('touchcancel', onTouchEnd);

    window.addEventListener('keydown', onKeyDown);

    console.log(
        `ScrollGuard aktiv: ${sections.length} Übergänge`
    );
}
