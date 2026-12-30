import { playwrightLauncher } from '@web/test-runner-playwright';

export default {
    files: 'test/browser.js',
    nodeResolve: true,
    browsers: [
        playwrightLauncher({
            product: 'chromium',
            launchOptions: {
                executablePath: process.env.CHROME_BIN || undefined,
                args: process.env.CI ? ['--no-sandbox'] : []
            }
        })
    ],
    coverageConfig: {
        include: ['web-notification.js'],
        report: true,
        reportDir: 'coverage',
        reporters: ['lcov', 'text'],
        threshold: { statements: 100, branches: 100, functions: 100, lines: 100 }
    }
};
