# ScAnYthing
Scan anything—instant barcode lookup, product photo gallery, and local catalog for macOS.

ScAnYthing is a lightweight, native-feeling macOS barcode scanner and visual inventory app built for USB/Bluetooth barcode scanners or manual entry. Scan any UPC, EAN, or product barcode to automatically detect the product name, fetch a crisp product photo, and save it into a searchable dark-mode gallery—with zero subscriptions and zero paid API keys.

Key Features:

• Instant Auto-Detection: Automatically identifies clean product names from Google Search and fetches matching product thumbnails from Yahoo Images in the background.

• Dark-Mode Visual Gallery: Every scanned item is saved into a live, filterable thumbnail grid so you can browse, edit, or re-select your gear at a glance.

• Peekable Search Tabs: Toggle the underlying Google and Yahoo search windows anytime with a single click (Show Tabs / Hide Tabs).

• 100% Local & Free: Stores your catalog locally as JSON with no cloud accounts, rate-limited APIs, or monthly fees.


# Installation & Setup (macOS)

1. Unzip & Move: Double-click ScAnYthing.zip to extract ScAnYthing.app, then drag it into your Applications folder.
2. **Install `pywebview` (One-Time Setup):** Open **Terminal** and run:
   ```bash
   pip3 install pywebview
   ```
   *(If macOS prompts you to install Command Line Developer Tools, click **Install** and re-run the command once it finishes.)*

3. First Launch (Bypass Gatekeeper): Since this is an unsigned indie app, Right-Click (or Control-Click) ScAnYthing.app in Applications and choose Open -> Open the very first time. After that, you can double-click it or launch it from Spotlight/Dock normally.
4. Start Scanning: Plug in any USB or Bluetooth barcode scanner (or type a barcode number manually) and press Enter.
