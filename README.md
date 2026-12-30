# ScAnYthing

**Scan anything**. ScAnYthing is a barcode scanning and visual inventory project.

## ScAnYthing POS

A new, lightweight POS interface is being developed in `/pos`. It is a responsive, installable web app designed as the first stage toward a custom POS experience.

### Run it

Open `pos/index.html` in a modern browser, or serve the `pos` folder over HTTP for full PWA/offline support.

### Register development update

The development branch adds a cash checkout screen with change calculation, external-terminal payment recording, and JSON backup/restore. External terminal payments are recorded only; no payment is processed by this app.

### Current features

- Barcode scanner input (USB/Bluetooth scanners that type as a keyboard and press Enter)
- Product catalog with barcode, price, and stock
- Touch-friendly checkout basket and quantity controls
- Tax setting
- Demo checkout with stock deduction
- Printable receipts and CSV sales export
- Local device storage and service-worker app-shell caching

**Important:** This is an early prototype. Data is stored in the browser on the device and is not synced or backed up. Checkout is a demo and does not process card payments. Compatibility with the HC POS0901-E hardware and its stock operating system has not yet been established.

The original macOS app description is preserved in the project history and release notes.
