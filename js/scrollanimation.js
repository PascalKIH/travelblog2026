
export function initSydneyScrollAnimation(map) {
    const track = document.getElementById('sydney-scroll-track');
    const cover = document.getElementById('sydney-cover');
    const navbar = document.querySelector('.navbar');

    if (!track || !cover) {
        console.error('Sydney-Scrollanimation: Elemente fehlen.');
        return;
    }

    // ==========================================
    // EINSTELLUNGEN
    // ==========================================

    const CONFIG = {
        // Startpunkt: Deutschland
        startCenter: [8.6821, 50.1109],
        startZoom: 4,

        // Zielpunkt: Sydney
        sydneyCenter: [151.2093, -33.8688],

        // Zoom während der Reise
        travelZoom: 1.5,

        // Zoom bei Ankunft über Sydney
        // Niedriger = mehr Umgebung sichtbar
        arrivalZoom: 3.5,

        // Maximaler Zoom auf die Postkarte
        finalZoom: 13.5,

        // Ende der Bewegung nach Sydney
        // 0.55 = nach 55 % der Scrollstrecke
        arrivalProgress: 0.55,

        // Beginn des finalen Heranzoomens
        zoomStartProgress: 0.65,

        // Beginn der HTML-Überblendung
        coverStartProgress: 0.99
    };

    // ==========================================
    // HILFSFUNKTIONEN
    // ==========================================

    function clamp(value) {
        return Math.max(0, Math.min(1, value));
    }

    function lerp(a, b, t) {
        return a + (b - a) * t;
    }

    // Sanftes Beschleunigen und Abbremsen
    function smoothstep(t) {
        t = clamp(t);
        return t * t * (3 - 2 * t);
    }

    // Fortschritt innerhalb einer Phase
    function phaseProgress(progress, start, end) {
        return smoothstep(
            (progress - start) / (end - start)
        );
    }

    function getProgress() {
        const rect = track.getBoundingClientRect();
        const navbarHeight =
            navbar?.getBoundingClientRect().height ?? 0;

        const visibleHeight =
            window.innerHeight - navbarHeight;

        const scrollDistance = Math.max(
            1,
            rect.height - visibleHeight
        );

        return clamp(
            (navbarHeight - rect.top) / scrollDistance
        );
    }

    // ==========================================
    // KAMERASTEUERUNG
    // ==========================================

    function updateCamera() {
        const progress = getProgress();

        let center;
        let zoom;

        // PHASE 1:
        // Von Deutschland nach Sydney reisen
        if (progress <= CONFIG.arrivalProgress) {
            const t = phaseProgress(
                progress,
                0,
                CONFIG.arrivalProgress
            );

            center = [
                lerp(
                    CONFIG.startCenter[0],
                    CONFIG.sydneyCenter[0],
                    t
                ),
                lerp(
                    CONFIG.startCenter[1],
                    CONFIG.sydneyCenter[1],
                    t
                )
            ];

            // Erst herauszoomen, dann leicht
            // an den Ankunftszoom annähern
            if (t < 0.35) {
                const zoomT = smoothstep(t / 0.35);

                zoom = lerp(
                    CONFIG.startZoom,
                    CONFIG.travelZoom,
                    zoomT
                );
            } else {
                const zoomT = smoothstep(
                    (t - 0.35) / 0.65
                );

                zoom = lerp(
                    CONFIG.travelZoom,
                    CONFIG.arrivalZoom,
                    zoomT
                );
            }
        }

        // PHASE 2:
        // Sydney bleibt mittig, Überblick behalten
        else if (progress <= CONFIG.zoomStartProgress) {
            center = CONFIG.sydneyCenter;
            zoom = CONFIG.arrivalZoom;
        }

        // PHASE 3:
        // Auf die Postkarte zoomen
        else {
            const t = phaseProgress(
                progress,
                CONFIG.zoomStartProgress,
                1
            );

            center = CONFIG.sydneyCenter;

            zoom = lerp(
                CONFIG.arrivalZoom,
                CONFIG.finalZoom,
                t
            );
        }

        map.jumpTo({
            center,
            zoom,
            pitch: 0,
            bearing: 0
        });

        // ==========================================
        // HTML-COVER EINBLENDEN
        // ==========================================

        const coverProgress = phaseProgress(
            progress,
            CONFIG.coverStartProgress,
            1
        );

        cover.style.opacity = coverProgress;
        cover.style.pointerEvents = 'none';
    }

    // ==========================================
    // SCROLL-EVENT
    // ==========================================

    let scheduled = false;

    function onScroll() {
        if (scheduled) return;

        scheduled = true;

        requestAnimationFrame(() => {
            updateCamera();
            scheduled = false;
        });
    }

    window.addEventListener('scroll', onScroll, {
        passive: true
    });

    updateCamera();

    console.log('Sydney-Scrollanimation aktiviert.');
}
