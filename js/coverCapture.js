

let coverUrl = null;

export async function captureSydneyCover() {
    const cover = document.getElementById('sydney-cover');

    if (!cover) {
        throw new Error('Sydney-Cover nicht gefunden.');
    }

    // Fenstergröße einmalig beim Aufruf erfassen
    const width = window.innerWidth;
    const height = window.innerHeight;

    // Schriftarten vollständig laden
    await document.fonts.ready;

    // Bilder im Cover vollständig laden
    await Promise.all(
        [...cover.querySelectorAll('img')].map(async (image) => {
            if (image.complete) return;

            await new Promise((resolve) => {
                image.addEventListener('load', resolve, { once: true });
                image.addEventListener('error', resolve, { once: true });
            });
        })
    );

    // HTML-Cover als PNG im Arbeitsspeicher erzeugen
    const blob = await window.htmlToImage.toBlob(cover, {
        width,
        height,
        pixelRatio: 1,
        cacheBust: false,
        backgroundColor: '#f5f0e8'

    });

    if (!blob) {
        throw new Error('Screenshot konnte nicht erzeugt werden.');
    }

    coverUrl = URL.createObjectURL(blob);

    console.log('Sydney-Cover erstellt:', {
        width,
        height,
        url: coverUrl
    });

    return coverUrl;
}

// Temporäre Bilddaten freigeben
export function releaseSydneyCover() {
    if (coverUrl) {
        URL.revokeObjectURL(coverUrl);
        coverUrl = null;
    }
}
