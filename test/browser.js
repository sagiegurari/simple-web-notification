import { assert } from 'chai';

window.assert = assert;

for (const src of ['/test/helpers/notify-mock.js', '/web-notification.js', '/test/spec/web-notification-spec.js']) {
    await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src;
        script.onload = resolve;
        script.onerror = reject;
        document.head.appendChild(script);
    });
}
