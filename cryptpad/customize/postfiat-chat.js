// Post Fiat Task Node - Unified Chat Panel Enhancement
// Adds avatar stack, typing indicators, mobile bottom sheet

(function() {
    'use strict';

    console.log('[PF-Chat] Initializing unified chat panel');

    // State
    const state = {
        isOpen: false,
        mobileMode: 'collapsed', // 'collapsed', 'peek', 'expanded'
        unreadCount: 0,
        typingUsers: [],
        onlineUsers: [],
        isMobile: window.innerWidth < 768
    };

    // Utility functions
    function getInitials(name) {
        if (!name) return '?';
        return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    }

    function getAvatarColor(name) {
        if (!name) return '#667eea';
        let hash = 0;
        for (let i = 0; i < name.length; i++) {
            hash = name.charCodeAt(i) + ((hash << 5) - hash);
        }
        const hue = hash % 360;
        return `hsl(${hue}, 60%, 50%)`;
    }

    function relativeTime(timestamp) {
        const now = Date.now();
        const diff = now - timestamp;
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 1) return 'now';
        if (minutes < 60) return `${minutes}m`;
        if (hours < 24) return `${hours}h`;
        if (days < 7) return `${days}d`;
        return new Date(timestamp).toLocaleDateString();
    }

    // Create custom chat header with avatar stack
    function createChatHeader(users) {
        const header = document.createElement('div');
        header.className = 'pf-chat-header';
        header.innerHTML = `
            <div class="pf-chat-header-top">
                <div class="pf-chat-header-title">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                    </svg>
                    Chat
                </div>
                <div class="pf-chat-header-actions">
                    <button class="pf-chat-minimize" title="Minimize">
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
                            <line x1="5" y1="12" x2="19" y2="12"></line>
                        </svg>
                    </button>
                    <button class="pf-chat-close" title="Close">
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    </button>
                </div>
            </div>
            <div class="pf-avatar-stack">
                <div class="pf-avatar-stack-avatars"></div>
                <span class="pf-presence-count">
                    <span class="pf-online-dot"></span>
                    <span class="pf-online-count">${users.length}</span> online
                </span>
            </div>
        `;

        // Populate avatar stack
        const avatarContainer = header.querySelector('.pf-avatar-stack-avatars');
        const maxAvatars = 4;
        const displayUsers = users.slice(0, maxAvatars);
        const remainingCount = users.length - maxAvatars;

        displayUsers.forEach(user => {
            const avatar = document.createElement('div');
            avatar.className = `pf-avatar ${user.online ? 'pf-online' : ''}`;
            avatar.title = user.name;

            if (user.avatar) {
                avatar.innerHTML = `<img src="${user.avatar}" alt="${user.name}">`;
            } else {
                avatar.innerHTML = `<div class="pf-avatar-default" style="background: ${getAvatarColor(user.name)}">${getInitials(user.name)}</div>`;
            }
            avatarContainer.appendChild(avatar);
        });

        if (remainingCount > 0) {
            const more = document.createElement('span');
            more.className = 'pf-avatar-stack-more';
            more.textContent = `+${remainingCount} more`;
            header.querySelector('.pf-avatar-stack').appendChild(more);
        }

        // Event handlers
        header.querySelector('.pf-chat-close').addEventListener('click', closeChat);
        header.querySelector('.pf-chat-minimize').addEventListener('click', minimizeChat);

        return header;
    }

    // Create typing indicator
    function createTypingIndicator(users) {
        const indicator = document.createElement('div');
        indicator.className = 'pf-typing-indicator';

        let text = '';
        if (users.length === 1) {
            text = `${users[0]} is typing`;
        } else if (users.length === 2) {
            text = `${users[0]} and ${users[1]} are typing`;
        } else if (users.length > 2) {
            text = `${users[0]}, ${users[1]}, and ${users.length - 2} others are typing`;
        }

        indicator.innerHTML = `
            <div class="pf-typing-dots">
                <span></span>
                <span></span>
                <span></span>
            </div>
            <span>${text}</span>
        `;

        return indicator;
    }

    // Create mobile FAB
    function createMobileFAB() {
        const fab = document.createElement('button');
        fab.className = 'pf-chat-fab';
        fab.id = 'pf-chat-fab';
        fab.innerHTML = `
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
            </svg>
        `;
        fab.addEventListener('click', toggleMobileChat);
        document.body.appendChild(fab);

        // Create backdrop
        const backdrop = document.createElement('div');
        backdrop.className = 'pf-chat-backdrop';
        backdrop.id = 'pf-chat-backdrop';
        backdrop.addEventListener('click', closeMobileChat);
        document.body.appendChild(backdrop);

        return fab;
    }

    // Update FAB badge
    function updateFABBadge(count) {
        const fab = document.getElementById('pf-chat-fab');
        if (!fab) return;

        let badge = fab.querySelector('.pf-fab-badge');
        if (count > 0) {
            if (!badge) {
                badge = document.createElement('span');
                badge.className = 'pf-fab-badge';
                fab.appendChild(badge);
            }
            badge.textContent = count > 9 ? '9+' : count;
        } else if (badge) {
            badge.remove();
        }
    }

    // Mobile chat controls
    function toggleMobileChat() {
        const drawer = document.querySelector('.cp-toolbar-chat-drawer');
        const backdrop = document.getElementById('pf-chat-backdrop');

        if (state.mobileMode === 'collapsed') {
            state.mobileMode = 'peek';
            drawer.classList.add('cp-toolbar-drawer-visible', 'pf-peek');
            backdrop.classList.add('visible');
        } else {
            closeMobileChat();
        }
    }

    function expandMobileChat() {
        const drawer = document.querySelector('.cp-toolbar-chat-drawer');
        drawer.classList.remove('pf-peek');
        state.mobileMode = 'expanded';
    }

    function closeMobileChat() {
        const drawer = document.querySelector('.cp-toolbar-chat-drawer');
        const backdrop = document.getElementById('pf-chat-backdrop');

        drawer.classList.remove('cp-toolbar-drawer-visible', 'pf-peek');
        backdrop.classList.remove('visible');
        state.mobileMode = 'collapsed';
    }

    // Desktop chat controls
    function openChat() {
        const drawer = document.querySelector('.cp-toolbar-chat-drawer');
        const button = document.getElementById('cp-toolbar-chat-drawer-open');

        if (drawer) {
            drawer.classList.add('cp-toolbar-drawer-visible');
            state.isOpen = true;
        }
        if (button) {
            button.classList.add('cp-toolbar-button-active');
        }
    }

    function closeChat() {
        const drawer = document.querySelector('.cp-toolbar-chat-drawer');
        const button = document.getElementById('cp-toolbar-chat-drawer-open');

        if (drawer) {
            drawer.classList.remove('cp-toolbar-drawer-visible');
            state.isOpen = false;
        }
        if (button) {
            button.classList.remove('cp-toolbar-button-active');
        }
    }

    function minimizeChat() {
        closeChat();
    }

    function toggleChat() {
        if (state.isOpen) {
            closeChat();
        } else {
            openChat();
        }
    }

    // Mark own messages
    function markOwnMessages() {
        // Get current user from CryptPad
        const username = localStorage.getItem('User_name');
        if (!username) return;

        const messages = document.querySelectorAll('.cp-app-contacts-message');
        messages.forEach(msg => {
            const sender = msg.querySelector('.cp-app-contacts-sender');
            if (sender) {
                const senderName = sender.textContent.trim().split('\n')[0];
                if (senderName === username || senderName.includes(username)) {
                    msg.classList.add('pf-own-message');
                }
            }
        });
    }

    // Group consecutive messages from same sender
    function groupMessages() {
        const messages = document.querySelectorAll('.cp-app-contacts-message');
        let lastSender = null;

        messages.forEach(msg => {
            const sender = msg.querySelector('.cp-app-contacts-sender');
            if (sender) {
                const senderName = sender.textContent.trim().split('\n')[0];
                if (senderName === lastSender) {
                    msg.classList.add('pf-grouped');
                } else {
                    msg.classList.remove('pf-grouped');
                }
                lastSender = senderName;
            }
        });
    }

    // Initialize chat enhancements
    function initChatEnhancements() {
        const chatDrawer = document.querySelector('.cp-toolbar-chat-drawer');
        if (!chatDrawer) {
            // Retry if not ready
            setTimeout(initChatEnhancements, 500);
            return;
        }

        console.log('[PF-Chat] Found chat drawer, enhancing...');

        // Add drag handle for mobile
        if (state.isMobile) {
            const dragHandle = document.createElement('div');
            dragHandle.className = 'pf-drag-handle';
            chatDrawer.insertBefore(dragHandle, chatDrawer.firstChild);

            // Create mobile FAB
            createMobileFAB();

            // Add swipe gestures
            let startY = 0;
            let currentY = 0;

            dragHandle.addEventListener('touchstart', (e) => {
                startY = e.touches[0].clientY;
            });

            dragHandle.addEventListener('touchmove', (e) => {
                currentY = e.touches[0].clientY;
                const diff = currentY - startY;

                if (state.mobileMode === 'peek' && diff < -50) {
                    expandMobileChat();
                } else if (state.mobileMode === 'expanded' && diff > 50) {
                    state.mobileMode = 'peek';
                    chatDrawer.classList.add('pf-peek');
                } else if (state.mobileMode === 'peek' && diff > 100) {
                    closeMobileChat();
                }
            });
        }

        // Get online users from CryptPad metadata if available
        const mockUsers = [
            { name: 'You', online: true },
            { name: 'Collaborator', online: true }
        ];

        // Insert custom header
        const existingHeader = chatDrawer.querySelector('.cp-app-contacts-header');
        if (existingHeader) {
            existingHeader.style.display = 'none';
        }

        const customHeader = createChatHeader(mockUsers);
        const messaging = chatDrawer.querySelector('#cp-app-contacts-messaging');
        if (messaging) {
            messaging.insertBefore(customHeader, messaging.firstChild);
        }

        // Setup mutation observer for new messages
        const messagesContainer = chatDrawer.querySelector('.cp-app-contacts-messages');
        if (messagesContainer) {
            const observer = new MutationObserver((mutations) => {
                mutations.forEach((mutation) => {
                    mutation.addedNodes.forEach((node) => {
                        if (node.classList && node.classList.contains('cp-app-contacts-message')) {
                            node.classList.add('pf-new');
                            setTimeout(() => node.classList.remove('pf-new'), 300);
                        }
                    });
                });
                markOwnMessages();
                groupMessages();
            });

            observer.observe(messagesContainer, { childList: true, subtree: true });
        }

        // Initial message processing
        markOwnMessages();
        groupMessages();

        // Override toggle button behavior
        const toggleButton = document.getElementById('cp-toolbar-chat-drawer-open');
        if (toggleButton && !state.isMobile) {
            toggleButton.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                toggleChat();
            }, true);
        }

        console.log('[PF-Chat] Enhancement complete');
    }

    // Handle responsive changes
    function handleResize() {
        const wasMobile = state.isMobile;
        state.isMobile = window.innerWidth < 768;

        if (wasMobile !== state.isMobile) {
            // Mode changed, reset state
            if (state.isMobile) {
                closeChat();
                if (!document.getElementById('pf-chat-fab')) {
                    createMobileFAB();
                }
            } else {
                closeMobileChat();
                const fab = document.getElementById('pf-chat-fab');
                const backdrop = document.getElementById('pf-chat-backdrop');
                if (fab) fab.remove();
                if (backdrop) backdrop.remove();
            }
        }
    }

    // Initialize when DOM is ready
    function init() {
        // Check if we're on a page with chat
        const path = window.location.pathname;
        const chatPages = ['/pad/', '/code/', '/sheet/', '/slide/', '/kanban/', '/whiteboard/', '/doc/', '/form/', '/diagram/'];

        const hasChat = chatPages.some(p => path.startsWith(p));
        if (!hasChat) {
            console.log('[PF-Chat] Not a chat-enabled page, skipping');
            return;
        }

        // Wait for CryptPad to initialize
        setTimeout(initChatEnhancements, 1000);

        // Handle resize
        window.addEventListener('resize', handleResize);

        // Keyboard shortcut (Cmd/Ctrl + \)
        document.addEventListener('keydown', (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === '\\') {
                e.preventDefault();
                if (state.isMobile) {
                    toggleMobileChat();
                } else {
                    toggleChat();
                }
            }
            // Escape to close
            if (e.key === 'Escape' && state.isOpen) {
                closeChat();
            }
        });
    }

    // Start
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
