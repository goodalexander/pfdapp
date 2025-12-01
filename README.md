# pfdapp

Post Fiat Decentralized Application - Web interface for Post Fiat ecosystem.

## Components

### CryptPad Customizations (`cryptpad/`)

Custom theme and integrations for CryptPad collaborative documents.

- **postfiat-theme.css** - Dark theme styling
- **postfiat-chat.css** - Chat panel styling
- **postfiat-chat.js** - Chat enhancements (experimental)
- **postfiat-wallet-v2.js** - PFTL wallet integration
- **pre-loading.js** - CSS/JS injection loader
- **index.html** - Custom landing page

### Wallet (planned)

PFTL wallet interface for managing Post Fiat tokens.

### DApp Interface (planned)

Main decentralized application interface.

## Deployment

### CryptPad Server

The CryptPad customizations are deployed by copying the `cryptpad/customize/` folder to a CryptPad installation:

```bash
# Copy to cryptpad server
cp -r cryptpad/customize/* /path/to/cryptpad/customize/
```

Currently running at: `http://178.156.143.199:4000`

## Development

### Structure

```
pfdapp/
├── cryptpad/
│   └── customize/         # CryptPad theme and customizations
│       ├── postfiat-theme.css
│       ├── postfiat-chat.css
│       ├── postfiat-chat.js
│       ├── postfiat-wallet-v2.js
│       ├── pre-loading.js
│       ├── index.html
│       ├── src/
│       ├── translations/
│       └── www/
├── wallet/                # (planned) Wallet interface
├── dapp/                  # (planned) Main dapp interface
└── README.md
```

## License

MIT
