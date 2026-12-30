# Contribution Guidelines
<!-- markdownlint-disable required-headers -->

## Issues

Found a bug? Got a question? Want some enhancement?<br>
First place to go is the repository issues section, and I'll try to help as much as possible.

## Pull Requests

Fixed a bug or just want to provided additional functionality?<br>
Simply fork this repository, implement your changes and create a pull request.<br>
Few guidelines regarding pull requests:

* This repository is integrated with github actions for continuous integration.<br>

Your pull request build must pass (the build will run automatically).<br>
You can run the following command locally to ensure the build will pass:

````sh
npm test
````

Install dependencies with `npm ci`, then install the test browser with
`npx playwright install --with-deps chromium`. Use `npm run format` to
format code and `npm run format:check` to check formatting without changes.

The Node 20-compatible web-test-runner dependency tree currently reports
`npm audit` findings in its development-only Koa and Puppeteer dependencies,
including unpatched `extract-zip` advisories. Do not expose the test server to
untrusted networks or use it to process untrusted archives. Reassess these
findings when upgrading the runner; `npm audit fix` does not currently resolve
them.

Publishing requires configuring npm trusted publishing for this repository and
`.github/workflows/publish.yml` on npmjs.com. The release tag or dispatch input
must match the version already committed in `package.json`. Prereleases use the
`next` npm dist-tag. Verify that GitHub CodeQL default setup is enabled in the
repository settings; this repository does not add a competing CodeQL workflow.
Coveralls and Snyk integrations must remain enabled in their respective services.

* This library is using multiple code inspection tools to validate certain level of standards.<br>The configuration is part of the repository and you can set your favorite IDE using that configuration.<br>You can run the following command locally to ensure the code inspection passes:

````sh
npm run lint
````

* There are many automatic unit tests as part of the library which provide full coverage of the functionality.<br>Any fix/enhancement must come with a set of tests to ensure it's working well.
