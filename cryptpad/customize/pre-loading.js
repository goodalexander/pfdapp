// SPDX-FileCopyrightText: 2023 XWiki CryptPad Team <contact@cryptpad.org> and contributors
//
// SPDX-License-Identifier: AGPL-3.0-or-later

(function () {
var logoPath = '/customize/CryptPad_logo_grey.svg';

// Inject Post Fiat theme CSS - delay to ensure it loads after other styles
function injectThemeCSS() {
    // Remove any existing theme links to avoid duplicates
    var existing = document.querySelectorAll('link[data-postfiat-theme]');
    existing.forEach(function(el) { el.remove(); });

    var themeLink = document.createElement('link');
    themeLink.rel = 'stylesheet';
    themeLink.type = 'text/css';
    themeLink.href = '/customize/postfiat-theme.css?v=' + Date.now();
    themeLink.setAttribute('data-postfiat-theme', 'true');
    document.head.appendChild(themeLink);
}

// Inject Post Fiat chat CSS and JS
function injectChatEnhancements() {
    // Inject chat CSS
    var existingCss = document.querySelectorAll('link[data-postfiat-chat]');
    existingCss.forEach(function(el) { el.remove(); });

    var chatCss = document.createElement('link');
    chatCss.rel = 'stylesheet';
    chatCss.type = 'text/css';
    chatCss.href = '/customize/postfiat-chat.css?v=' + Date.now();
    chatCss.setAttribute('data-postfiat-chat', 'true');
    document.head.appendChild(chatCss);

    // Inject chat JS (only once)
    if (!document.querySelector('script[data-postfiat-chat]')) {
        var chatJs = document.createElement('script');
        chatJs.src = '/customize/postfiat-chat.js?v=' + Date.now();
        chatJs.setAttribute('data-postfiat-chat', 'true');
        document.body.appendChild(chatJs);
    }
}

// Inject after delays to ensure it loads after LESS-compiled styles
setTimeout(injectThemeCSS, 500);
setTimeout(injectThemeCSS, 1500);
setTimeout(injectThemeCSS, 3000);
setTimeout(injectThemeCSS, 5000);

// Inject chat CSS only (no JS for now - CSS is safe)
function injectChatCSS() {
    var existingCss = document.querySelectorAll('link[data-postfiat-chat]');
    existingCss.forEach(function(el) { el.remove(); });

    var chatCss = document.createElement('link');
    chatCss.rel = 'stylesheet';
    chatCss.type = 'text/css';
    chatCss.href = '/customize/postfiat-chat.css?v=' + Date.now();
    chatCss.setAttribute('data-postfiat-chat', 'true');
    document.head.appendChild(chatCss);
}

setTimeout(injectChatCSS, 2000);
setTimeout(injectChatCSS, 4000);

var elem = document.createElement('div');
elem.setAttribute('id', 'placeholder');
elem.innerHTML = `
<div></div>
<div class="placeholder-message-container">
    <p>Loading...</p>
</div>
<div id="placeholder-loading-footer">
    <div class="placeholder-logo-container">
        <img class="placeholder-logo" alt="" aria-hidden="true" src="${logoPath}"><span>Post Fiat</span>
    </div>
    <div id="placeholder-loading-status">
        <i data-lucide="lock" aria-hidden="true"></i>
        <span>End-to-end encrypted</span>
    </div>
</div>
`;

// Always use dark theme for Post Fiat
elem.classList.add('dark-theme');

var req;
try {
    req = JSON.parse(decodeURIComponent(window.location.hash.substring(1)));
} catch (e) {}

document.addEventListener('DOMContentLoaded', function() {
    document.body.appendChild(elem);
    window.CP_preloadingTime = +new Date();

    // soft transition between inner and outer placeholders
    if (req && req.time && (+new Date() - req.time > 2000)) {
        try {
            var logo = document.querySelector('.placeholder-logo-container');
            var message = document.querySelector('.placeholder-message-container');
            logo.style.opacity = 100;
            message.style.opacity = 100;
            logo.style.animation = 'none';
            message.style.animation = 'none';
        } catch (err) {}
    }

    // fallback if CSS animations not available
    setTimeout(() => {
        try {
            document.querySelector('.placeholder-logo-container').style.opacity = 100;
            document.querySelector('.placeholder-message-container').style.opacity = 100;
        } catch (e) {}
    }, 3000);
});
}());
