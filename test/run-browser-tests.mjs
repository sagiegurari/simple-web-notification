import { readFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { build } from 'esbuild';
import coverageLib from 'istanbul-lib-coverage';
import { createInstrumenter } from 'istanbul-lib-instrument';
import reportLib from 'istanbul-lib-report';
import reports from 'istanbul-reports';

const { createCoverageMap } = coverageLib;
const { createContext } = reportLib;
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const libraryPath = path.join(root, 'web-notification.js');
const coverageDirectory = path.join(root, 'coverage');
const browser = await chromium.launch({
    headless: true,
    args: process.env.CI ? ['--no-sandbox'] : []
});

try {
    const page = await browser.newPage();
    await page.setContent('<!doctype html><html><head></head><body></body></html>');
    await page.addScriptTag({ path: path.join(root, 'node_modules/mocha/mocha.js') });

    const { outputFiles } = await build({
        stdin: {
            contents: "import { assert } from 'chai'; window.assert = assert;",
            resolveDir: root,
            loader: 'js'
        },
        bundle: true,
        format: 'iife',
        write: false
    });
    await page.addScriptTag({ content: outputFiles[0].text });
    await page.evaluate(() => window.mocha.setup({ ui: 'bdd', reporter: 'dot' }));

    for (const testPath of [
        path.join(root, 'test/helpers/notify-mock.js'),
        libraryPath,
        path.join(root, 'test/spec/web-notification-spec.js')
    ]) {
        const source = await readFile(testPath, 'utf8');
        const content = testPath === libraryPath ? createInstrumenter().instrumentSync(source, libraryPath) : source;
        await page.addScriptTag({ content });
    }

    const result = await page.evaluate(
        () =>
            new Promise((resolve) => {
                let runner;
                runner = window.mocha.run((failures) => resolve({ failures, stats: runner.stats }));
            })
    );
    if (result.failures) {
        throw new Error(`${result.failures} browser tests failed`);
    }

    const coverageData = await page.evaluate(() => window.__coverage__);
    const coverage = createCoverageMap(coverageData);
    await mkdir(coverageDirectory, { recursive: true });
    const context = createContext({ dir: coverageDirectory, coverageMap: coverage });
    reports.create('lcovonly').execute(context);
    reports.create('text').execute(context);

    const summary = coverage.getCoverageSummary().toJSON();
    const missed = ['statements', 'branches', 'functions', 'lines'].filter((metric) => summary[metric].pct < 100);
    if (missed.length) {
        throw new Error(`Coverage below 100%: ${missed.join(', ')}`);
    }
    console.log(`Browser tests: ${result.stats.passes} passed; coverage: 100%`);
} finally {
    await browser.close();
}
