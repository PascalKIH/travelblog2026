
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const browser = await chromium.launch();

try {
    const page = await browser.newPage({
        viewport: {
            width: 1920,
            height: 1080
        },
        deviceScaleFactor: 1
    });

    await page.goto('http://localhost:5500/australia.html');

    const cover = page.locator('#sydney-cover');

    await cover.waitFor({ state: 'visible' });

    await page.evaluate(async () => {
        await document.fonts.ready;
    });

    await cover.evaluate(async (element) => {
        const images = [...element.querySelectorAll('img')];

        await Promise.all(
            images.map(async (image) => {
                if (!image.complete) {
                    await new Promise((resolve) => {
                        image.addEventListener('load', resolve, {
                            once: true
                        });
                        image.addEventListener('error', resolve, {
                            once: true
                        });
                    });
                }
            })
        );
    });

    await mkdir('images/australia/sydney', {
        recursive: true
    });

    await cover.screenshot({
        path: 'images/australia/sydney/cover.png',
        animations: 'disabled'
    });

    console.log('Sydney-Cover erfolgreich erstellt!');
} finally {
    await browser.close();
}
