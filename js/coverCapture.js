
const coverUrls = new Map();

export async function captureAllCovers(destinations) {
    if (!window.htmlToImage) {
        throw new Error('html-to-image wurde nicht geladen.');
    }

    const width = window.innerWidth;
    const height = window.innerHeight;

    await document.fonts.ready;

    for (const destination of destinations) {
        const cover = document.getElementById(
            `${destination.id}-cover`
        );

        if (!cover) {
            throw new Error(
                `Cover fehlt: ${destination.id}`
            );
        }

        await Promise.all(
            [...cover.querySelectorAll('img')].map(image => {
                if (image.complete) return Promise.resolve();

                return new Promise(resolve => {
                    image.addEventListener('load', resolve, {
                        once: true
                    });

                    image.addEventListener('error', resolve, {
                        once: true
                    });
                });
            })
        );

        const blob = await window.htmlToImage.toBlob(cover, {
            width,
            height,
            pixelRatio: 1,
            cacheBust: false,
            backgroundColor: '#f5f0e8'
        });

        if (!blob) {
            throw new Error(
                `Screenshot fehlgeschlagen: ${destination.id}`
            );
        }

        const url = URL.createObjectURL(blob);

        coverUrls.set(destination.id, url);

        console.log(`Postkarte erstellt: ${destination.name}`);
    }

    return coverUrls;
}

export function releaseAllCovers() {
    for (const url of coverUrls.values()) {
        URL.revokeObjectURL(url);
    }

    coverUrls.clear();
}
