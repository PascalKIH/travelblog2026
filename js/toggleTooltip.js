export function toggleTooltip() {
    const cover = document.getElementById('sydney-cover');
    if (!cover) return;

    const photos = [
        ...cover.querySelectorAll('.sydney-photo')
    ];

    const mobile = window.matchMedia(
        '(max-width: 767px) and (hover: none)'
    );

    function closeAll(except = null) {
        photos.forEach(photo => {
            if (photo !== except) {
                photo.classList.remove('is-open');
                photo.setAttribute('aria-expanded', 'false');
            }
        });
    }

    photos.forEach(photo => {
        photo.setAttribute('role', 'button');
        photo.setAttribute('aria-expanded', 'false');

        function toggle() {
            if (!mobile.matches) return;

            const wasOpen = photo.classList.contains('is-open');

            closeAll();

            photo.classList.toggle('is-open', !wasOpen);
            photo.setAttribute(
                'aria-expanded',
                String(!wasOpen)
            );
        }

        photo.addEventListener('click', toggle);

        photo.addEventListener('keydown', event => {
            if (!mobile.matches) return;

            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                toggle();
            }
        });
    });

    document.addEventListener('click', event => {
        if (!mobile.matches) return;

        if (!event.target.closest('#sydney-cover .sydney-photo')) {
            closeAll();
        }
    });

    mobile.addEventListener('change', () => {
        closeAll();
    });
}