# Quick Link

Quick Link is a small browser extension for saving named links in Chrome and Firefox. Links are stored in the browser profile with the WebExtensions `storage.local` API, so they remain available after closing and reopening the browser. Data is not synchronized between browsers or devices.

## Features

- Add a link by entering its name and URL.
- Use the current tab to fill in its title and URL, then review and save it.
- Copy a saved link's URL to the clipboard.
- Rename or remove saved links.
- Open a saved link in a new tab.
- Keep saved data locally without an account or backend.

Only `http` and `https` URLs are accepted. Each browser/profile has its own separate local list.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Install and run locally

```sh
npm install
npm run dev
```

WXT starts a development browser with the extension loaded. To run Firefox instead:

```sh
npm run dev:firefox
```

Use the extension's toolbar button to open the popup. Add a link by entering a name and URL, or choose **Use current tab**, review the populated fields, and choose **Add link**. Use **Rename** to edit a saved link's name.

## Build and package

Create production builds:

```sh
npm run build
npm run build:firefox
npm run typecheck
```

Create store-uploadable ZIP packages:

```sh
npm run zip
npm run zip:firefox
```

WXT reports the generated package paths. Upload the Chrome package to the Chrome Web Store and the Firefox package to Mozilla Add-ons (AMO); do not upload the source project folder as the extension package.

Before submission, verify each production package in the target browser. The extension icon is included; prepare listing screenshots, descriptions, and any requested promotional images. Confirm the listing name and version, and check the current store policies and review requirements.

## Publish on the Chrome Web Store

1. Create a publisher account in the [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole), agree to the developer terms, and pay the one-time registration fee.
2. Build the Chrome package with `npm run zip`.
3. In the dashboard, choose **Add new item** and upload the generated Chrome ZIP.
4. Complete the store listing, privacy practices, distribution, and any requested reviewer-test information. Describe the extension's single purpose and declare its data handling accurately.
5. Submit the item for review. Choose immediate or deferred publication if the dashboard offers that choice.
6. Address review feedback in the dashboard. For later releases, increment `version` in `package.json`, rebuild, and upload the new package to the existing store item.

Official guidance: [Publish in the Chrome Web Store](https://developer.chrome.com/docs/webstore/publish/), [prepare your extension](https://developer.chrome.com/docs/webstore/prepare/), and [Chrome Web Store program policies](https://developer.chrome.com/docs/webstore/program-policies/).

## Publish on Mozilla Add-ons (Firefox)

1. Create or sign in to a Mozilla account and open the [Add-ons Developer Hub](https://addons.mozilla.org/developers/).
2. Build the Firefox package with `npm run zip:firefox`.
3. Choose **Submit a New Add-on**, select **On this site** to list it publicly on AMO, and upload the generated Firefox ZIP.
4. Review the validation report and resolve errors (and relevant warnings). Select compatible platforms and answer the source-code questions. WXT also creates `.output/quick-link-0.2.0-sources.zip`; provide it if AMO requests a source package for the bundled build.
5. Complete the listing details, category, support information, license, privacy disclosures, and reviewer notes as applicable, then submit the version.
6. Follow the submission status and any review feedback in the Developer Hub. For updates, upload a new version to the existing add-on listing.

Official guidance: [Submitting an add-on](https://extensionworkshop.com/documentation/publish/submitting-an-add-on/), [package your extension](https://extensionworkshop.com/documentation/publish/package-your-extension/), and [Mozilla Add-on Policies](https://extensionworkshop.com/documentation/publish/add-on-policies/).

## Permissions and privacy

The extension requests:

- `storage` to save names and URLs in the current browser profile.
- `activeTab` to read the current tab's title and URL after the user opens the extension and chooses **Use current tab**.
- `clipboardWrite` to copy a link URL after the user selects its copy button.

This implementation has no server, account, analytics, or synchronization. The extension stores saved link names and URLs locally. Keep store declarations aligned with the actual behavior of the submitted build, and consult current Chrome and Mozilla policies before publishing.
