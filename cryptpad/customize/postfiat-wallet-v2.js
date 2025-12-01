// Post Fiat Wallet Integration for CryptPad Drive
// Matches the main page wallet panel design

(function() {
    const SNAP_ID = 'npm:@postfiat/pftl-snap';

    console.log("Post Fiat Wallet Script Loaded");

    // Global state
    let walletAddress = null;
    let walletPanelOpen = false;

    function createWalletUI() {
        const path = window.location.pathname;

        // Hide on homepage - it has its own wallet
        if (path === '/' || path === '/index.html') {
            return;
        }

        // Wait for body
        if (!document.body) {
            setTimeout(createWalletUI, 100);
            return;
        }

        // Don't duplicate
        if (document.getElementById('pft-wallet-toggle')) {
            return;
        }

        // Inject CSS
        const style = document.createElement('style');
        style.textContent = `
            /* Wallet Toggle Button */
            .pft-wallet-toggle {
                position: fixed;
                bottom: 20px;
                right: 20px;
                width: 50px;
                height: 50px;
                background: linear-gradient(135deg, rgba(102, 126, 234, 0.8) 0%, rgba(118, 75, 162, 0.8) 100%);
                border: none;
                border-radius: 50%;
                color: #fff;
                font-size: 1.2rem;
                cursor: pointer;
                z-index: 10001;
                box-shadow: 0 4px 20px rgba(102, 126, 234, 0.4);
                transition: all 0.3s;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            .pft-wallet-toggle:hover {
                transform: scale(1.1);
                box-shadow: 0 6px 30px rgba(102, 126, 234, 0.6);
            }

            /* Wallet Panel */
            .pft-wallet-panel {
                position: fixed;
                bottom: 20px;
                right: 20px;
                width: 320px;
                background: rgba(10, 10, 15, 0.95);
                backdrop-filter: blur(20px);
                border: 1px solid rgba(255, 255, 255, 0.1);
                border-radius: 16px;
                padding: 20px;
                z-index: 10002;
                display: none;
                box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
                font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
            }
            .pft-wallet-panel.open { display: block; }

            .pft-wallet-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 20px;
                padding-bottom: 15px;
                border-bottom: 1px solid rgba(255, 255, 255, 0.1);
            }
            .pft-wallet-title {
                font-family: 'Orbitron', 'Inter', sans-serif;
                font-size: 0.9rem;
                letter-spacing: 0.1em;
                color: #fff;
            }
            .pft-wallet-close {
                background: none;
                border: none;
                color: #666;
                font-size: 1.5rem;
                cursor: pointer;
                padding: 0;
                line-height: 1;
                transition: color 0.2s;
            }
            .pft-wallet-close:hover { color: #fff; }

            .pft-wallet-section {
                margin-bottom: 18px;
            }
            .pft-wallet-label {
                font-size: 0.7rem;
                text-transform: uppercase;
                letter-spacing: 0.15em;
                color: #555;
                margin-bottom: 8px;
            }
            .pft-wallet-address {
                font-family: monospace;
                font-size: 0.75rem;
                color: #aaa;
                word-break: break-all;
                background: rgba(255, 255, 255, 0.03);
                padding: 10px 12px;
                border-radius: 8px;
                border: 1px solid rgba(255, 255, 255, 0.06);
            }
            .pft-wallet-balance {
                font-family: 'Orbitron', 'Inter', sans-serif;
                font-size: 1.8rem;
                color: #fff;
                display: flex;
                align-items: baseline;
                gap: 8px;
            }
            .pft-wallet-balance-unit {
                font-size: 0.9rem;
                color: #666;
            }
            .pft-wallet-tx-list {
                list-style: none;
                padding: 0;
                margin: 0;
            }
            .pft-wallet-tx-item {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 8px 0;
                border-bottom: 1px solid rgba(255, 255, 255, 0.05);
                font-size: 0.75rem;
            }
            .pft-wallet-tx-item:last-child { border-bottom: none; }
            .pft-wallet-tx-type { color: #aaa; }
            .pft-wallet-tx-link {
                color: #667eea;
                text-decoration: none;
            }
            .pft-wallet-tx-link:hover { text-decoration: underline; }

            .pft-wallet-refresh {
                width: 100%;
                padding: 10px;
                background: rgba(255, 255, 255, 0.05);
                border: 1px solid rgba(255, 255, 255, 0.1);
                border-radius: 8px;
                color: #888;
                font-size: 0.75rem;
                cursor: pointer;
                transition: all 0.2s;
                margin-top: 15px;
            }
            .pft-wallet-refresh:hover {
                background: rgba(255, 255, 255, 0.1);
                color: #fff;
            }
            .pft-wallet-logout {
                width: 100%;
                padding: 10px;
                background: rgba(220, 53, 69, 0.15);
                border: 1px solid rgba(220, 53, 69, 0.3);
                border-radius: 8px;
                color: #dc3545;
                font-size: 0.75rem;
                cursor: pointer;
                transition: all 0.2s;
                margin-top: 8px;
            }
            .pft-wallet-logout:hover {
                background: rgba(220, 53, 69, 0.3);
                color: #ff6b6b;
            }
            .pft-wallet-connecting {
                color: #888;
                text-align: center;
                padding: 20px 0;
            }
        `;
        document.head.appendChild(style);

        // Create toggle button
        const toggle = document.createElement('button');
        toggle.id = 'pft-wallet-toggle';
        toggle.className = 'pft-wallet-toggle';
        toggle.innerHTML = '⬡';
        toggle.title = 'Open Wallet';
        toggle.addEventListener('click', openWalletPanel);
        document.body.appendChild(toggle);

        // Create wallet panel
        const panel = document.createElement('div');
        panel.id = 'pft-wallet-panel';
        panel.className = 'pft-wallet-panel';
        panel.innerHTML = `
            <div class="pft-wallet-header">
                <span class="pft-wallet-title">PFTL WALLET</span>
                <button class="pft-wallet-close" id="pft-wallet-close">&times;</button>
            </div>
            <div id="pft-wallet-body">
                <div class="pft-wallet-connecting">Click to connect wallet...</div>
            </div>
        `;
        document.body.appendChild(panel);

        // Add close handler
        document.getElementById('pft-wallet-close').addEventListener('click', closeWalletPanel);

        // Check if user is logged in with XRPL address
        const username = localStorage.getItem('User_name');
        if (username && username.startsWith('r')) {
            walletAddress = username;
        }

        console.log("Post Fiat Wallet: UI created");
    }

    function openWalletPanel() {
        const panel = document.getElementById('pft-wallet-panel');
        const toggle = document.getElementById('pft-wallet-toggle');

        panel.classList.add('open');
        toggle.style.display = 'none';
        walletPanelOpen = true;

        if (walletAddress) {
            renderWalletContent(walletAddress);
            fetchWalletData(walletAddress);
        } else {
            connectAndLoad();
        }
    }

    function closeWalletPanel() {
        const panel = document.getElementById('pft-wallet-panel');
        const toggle = document.getElementById('pft-wallet-toggle');

        panel.classList.remove('open');
        toggle.style.display = 'flex';
        walletPanelOpen = false;
    }

    async function connectAndLoad() {
        const body = document.getElementById('pft-wallet-body');
        if (!body) return;

        if (!window.ethereum) {
            body.innerHTML = '<div class="pft-wallet-connecting">MetaMask not found</div>';
            return;
        }

        try {
            body.innerHTML = '<div class="pft-wallet-connecting">Connecting...</div>';

            await window.ethereum.request({
                method: 'wallet_requestSnaps',
                params: { [SNAP_ID]: {} },
            });

            const response = await window.ethereum.request({
                method: 'wallet_invokeSnap',
                params: {
                    snapId: SNAP_ID,
                    request: { method: 'xrpl_getAccount' }
                }
            });

            if (response && response.account) {
                walletAddress = response.account;
                renderWalletContent(response.account);
                fetchWalletData(response.account);
            } else {
                body.innerHTML = '<div class="pft-wallet-connecting">Failed to get account</div>';
            }

        } catch (e) {
            console.error(e);
            body.innerHTML = `<div class="pft-wallet-connecting">Error: ${e.message}</div>`;
        }
    }

    function renderWalletContent(account) {
        const body = document.getElementById('pft-wallet-body');
        if (!body) return;

        body.innerHTML = `
            <div class="pft-wallet-section">
                <div class="pft-wallet-label">Address</div>
                <div class="pft-wallet-address">${account}</div>
            </div>

            <div class="pft-wallet-section">
                <div class="pft-wallet-label">Balance</div>
                <div class="pft-wallet-balance">
                    <span id="pft-balance-value">--</span>
                    <span class="pft-wallet-balance-unit">PFT</span>
                </div>
            </div>

            <div class="pft-wallet-section">
                <div class="pft-wallet-label">Recent Transactions</div>
                <ul class="pft-wallet-tx-list" id="pft-tx-list">
                    <li class="pft-wallet-tx-item"><span class="pft-wallet-tx-type">Loading...</span></li>
                </ul>
            </div>

            <button class="pft-wallet-refresh" id="pft-refresh-btn">↻ Refresh</button>
            <button class="pft-wallet-logout" id="pft-logout-btn">Log Out</button>
        `;

        // Add event listeners
        document.getElementById('pft-refresh-btn').addEventListener('click', function() {
            fetchWalletData(account);
        });

        document.getElementById('pft-logout-btn').addEventListener('click', logout);
    }

    async function fetchWalletData(account) {
        const RPC_URL = "/api/pft-proxy";
        const balanceEl = document.getElementById('pft-balance-value');
        const txListEl = document.getElementById('pft-tx-list');

        if (balanceEl) balanceEl.innerText = "...";

        // Fetch balance
        try {
            const infoRes = await fetch(RPC_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    method: "account_info",
                    params: [{ account: account, ledger_index: "validated" }]
                })
            }).then(r => r.json());

            if (infoRes.result && infoRes.result.account_data) {
                const drops = infoRes.result.account_data.Balance;
                const pft = parseInt(drops) / 1000000;
                if (balanceEl) balanceEl.innerText = pft.toFixed(2);
            } else {
                if (balanceEl) balanceEl.innerText = "0.00";
            }
        } catch (e) {
            console.error("Balance fetch error:", e);
            if (balanceEl) balanceEl.innerText = "--";
        }

        // Fetch transactions
        try {
            const txRes = await fetch(RPC_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    method: "account_tx",
                    params: [{ account: account, limit: 5 }]
                })
            }).then(r => r.json());

            if (txListEl) {
                txListEl.innerHTML = '';
                if (txRes.result && txRes.result.transactions && txRes.result.transactions.length > 0) {
                    txRes.result.transactions.forEach(item => {
                        const tx = item.tx;
                        const li = document.createElement('li');
                        li.className = 'pft-wallet-tx-item';
                        li.innerHTML = `
                            <span class="pft-wallet-tx-type">${tx.TransactionType}</span>
                            <a href="https://explorer.testnet.postfiat.org/transactions/${tx.hash}/simple" target="_blank" class="pft-wallet-tx-link">View →</a>
                        `;
                        txListEl.appendChild(li);
                    });
                } else {
                    txListEl.innerHTML = '<li class="pft-wallet-tx-item"><span class="pft-wallet-tx-type">No transactions</span></li>';
                }
            }
        } catch (e) {
            console.error("Tx fetch error:", e);
            if (txListEl) txListEl.innerHTML = '<li class="pft-wallet-tx-item"><span class="pft-wallet-tx-type" style="color:#dc3545;">Network error</span></li>';
        }
    }

    function logout() {
        // Clear all CryptPad localStorage keys
        const keysToRemove = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && (key.startsWith('User_') || key.startsWith('CRYPTPAD_') || key.startsWith('cryptpad'))) {
                keysToRemove.push(key);
            }
        }
        keysToRemove.forEach(key => localStorage.removeItem(key));

        // Also clear common auth keys
        localStorage.removeItem('loginToken');
        localStorage.removeItem('blockHash');

        // Clear session storage too
        sessionStorage.clear();

        // Redirect to homepage
        window.location.href = '/';
    }

    // Initialize
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', createWalletUI);
    } else {
        createWalletUI();
    }

})();
