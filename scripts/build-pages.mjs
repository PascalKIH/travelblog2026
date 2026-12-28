
/**
 * Statischer GitHub-Pages-Build fuer Fernweh-Logbuch.
 * Keine Bundler-Konfiguration notwendig; bestehende HTML-Pfade bleiben gueltig.
 * Aufruf: npm ci && node scripts/build-pages.mjs
 */
import {
    cpSync,
    existsSync,
    mkdirSync,
    readFileSync,
    readdirSync,
    rmSync,
    writeFileSync
} from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const output = path.join(root, 'dist');

function copy(source, target = source) {
    const from = path.join(root, source);
    const to = path.join(output, target);

    if (!existsSync(from)) {
        throw new Error(`Datei/Ordner fehlt: ${source}`);
    }

    mkdirSync(path.dirname(to), { recursive: true });
    cpSync(from, to, { recursive: true, force: true });
    console.log(`✓ ${source}`);
}

function collectFiles(folder, extension) {
    if (!existsSync(folder)) return [];
    const found = [];

    for (const item of readdirSync(folder, { withFileTypes: true })) {
        const name = path.join(folder, item.name);

        if (item.isDirectory()) {
            found.push(...collectFiles(name, extension));
        } else if (item.isFile() && name.endsWith(extension)) {
            found.push(name);
        }
    }

    return found;
}

function validateRelativePath(fromFile, reference) {
    if (
        !reference ||
        /^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(reference)
    ) return;

    const cleanReference = reference.split(/[?#]/, 1)[0];
    if (!cleanReference) return;

    // GitHub Pages verwendet einen Repository-Unterpfad.
    if (cleanReference.startsWith('/')) {
        throw new Error(
            `Root-absoluter Pfad in ${fromFile}: ${reference}`
        );
    }

    const resolved = path.resolve(
        path.dirname(fromFile),
        cleanReference
    );

    if (
        !resolved.startsWith(output + path.sep) &&
        resolved !== output
    ) {
        throw new Error(
            `Ungueltiger relativer Pfad in ${fromFile}: ${reference}`
        );
    }

    if (!existsSync(resolved)) {
        throw new Error(
            `Fehlende Ressource in ${
                path.relative(output, fromFile)
            }: ${reference}`
        );
    }
}

function validateBuild() {
    for (const htmlPath of collectFiles(output, '.html')) {
        const html = readFileSync(htmlPath, 'utf8');

        const refs = [
            ...html.matchAll(
                /\b(?:src|href)\s*=\s*["']([^"']+)["']/gi
            )
        ];

        for (const [, reference] of refs) {
            validateRelativePath(htmlPath, reference);
        }
    }

    for (const jsPath of collectFiles(
        path.join(output, 'js'),
        '.js'
    )) {
        const javascript = readFileSync(jsPath, 'utf8');

        const imports = javascript.matchAll(
            /\b(?:import|export)\s+(?:[^'";]*?\s+from\s*)?["'](\.[^"']+)["']/g
        );

        for (const [, reference] of imports) {
            validateRelativePath(jsPath, reference);
        }
    }

    console.log('✓ Relative HTML- und Modulpfade geprueft');
}

rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });

// Nur die benoetigten Seiten und Dateien kopieren.
for (const source of [
    'index.html',
    'australia.html',
    'favicon.svg',
    'css',
    'js'
]) {
    copy(source);
}

if (existsSync(path.join(root, 'images'))) {
    copy('images');
}

// Lokal verwendete Bibliotheken fuer GitHub Pages kopieren.
const vendorFiles = [
    'node_modules/mapbox-gl/dist/mapbox-gl.css',
    'node_modules/mapbox-gl/dist/mapbox-gl.js',
    'node_modules/bootstrap/dist/css/bootstrap.min.css',
    'node_modules/bootstrap/dist/js/bootstrap.bundle.min.js',
    'node_modules/html-to-image/dist/html-to-image.js'
];

for (const file of vendorFiles) {
    copy(file);
}

// Jekyll-Verarbeitung deaktivieren.
writeFileSync(path.join(output, '.nojekyll'), '');

validateBuild();

console.log(
    `\nGitHub-Pages-Paket bereit: ${
        path.relative(root, output)
    }/`
);
