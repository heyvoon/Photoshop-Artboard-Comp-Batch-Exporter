# Artboard Comp Batch Exporter

A powerful, open-source automation utility for **Adobe Photoshop** that bridges the gap between layout variations and production outputs. It cross-multiplies selected **Layer Comps** (design variants, slogans, colorways) against targeted **Artboards** (product models, canvas sizes, device dimensions) to batch-export isolated, high-resolution transparent assets seamlessly.

Built for print-on-demand (POD) operators, digital artists, asset creators, and production engineers looking for a pure one-click deployment pipeline.

---

## 🚀 Features

- **Dual-Matrix Scope Selection:** Independent control over which Layer Comps and Artboards to process side-by-side. Run a full production cycle or target an isolated single asset patch.
- **Native Scrollable UI:** Upgraded with responsive ScriptUI listboxes to easily handle files with dozens of variations without clipping layout containers.
- **Native OS File Routing:** Absolute resolution via `.fsName` strings to guarantee export delivery across different operating systems.
- **Fail-Safe Loop Interrupter:** Embedded thread execution watchdog allowing you to safely hold the `ESC` key to break the deployment loop mid-run without crashing your machine or hanging the process.
- **Silent Multi-Selection Tracking:** Leverages low-level Photoshop Action Manager references to accurately isolate layers and map hidden artboard indexes.

---

## ⚙️ Installation

To embed the script directly into your Photoshop application menu for native execution:

1. **Download** the script file: `Artboard Comp Batch Exporter.jsx`.
2. **Move** the file into your Photoshop presets directory:
   - 📂 **Windows:** `C:\Program Files\Adobe\Adobe Photoshop 2026\Presets\Scripts\`
   - 📂 **Mac:** `/Applications/Adobe Photoshop 2026/Presets/Scripts/`
3. **Restart** Photoshop to allow the engine to initialize and map the presets directory.

The tool will now cleanly appear under **File > Scripts > Artboard Comp Batch Exporter** with professional platform integration.

### ⌨️ Binding a Keyboard Shortcut (Highly Recommended)
1. Go to **Edit > Keyboard Shortcuts...** (`Alt + Shift + Ctrl + K`).
2. Set *Shortcuts For:* to **Application Menus**.
3. Expand **File**, scroll down to **Scripts**, and select **Artboard Comp Batch Exporter**.
4. Press your desired key combination (e.g., `Ctrl + F12`).
5. Click **Accept** and then **OK**.

---


## 📁 Included Production Template

To help you get started immediately, the repository includes a standardized production template file:
- **`Production_Print_Artboards.psdt`**: A Photoshop Document Template containing **3 pre-configured Artboards** tailored for primary tee shirt sizes. 

### How to use the template:
1. Open `Production_Print_Artboards.psdt` to spin up a clean working file instance.
2. Place your high-resolution artwork or design elements within the designated bounds.
3. Establish your slogan, colorway, or graphic variations using standard **Layer Comps**.
4. Fire up the script to cross-multiply and export your matrix assets instantly.
\n## 🛠️ How to Use

1. Open your master compilation file containing your **Artboards** and **Layer Comps**.
2. Launch the script via your custom hotkey or the **File > Scripts** menu.
3. Configure your deployment footprint inside the control panel window:
   - To export everything, leave **All Comps** and **All Sizes** selected.
   - To target specific outputs, switch to **Custom Select**. Hold down the `Ctrl` key (or `Cmd` on Mac) and click the specific items you want to isolate.
4. Click **Begin Export**.
5. Select your target system directory folder from the OS popup dialog block.
6. The automation pipeline will execute, rendering individual high-resolution transparent PNG-24 assets safely matching the file naming format: `[Layer_Comp_Name]_[Artboard_Name].png`.

⚠️ **Emergency Break:** Notice an error or typo while the script is running? Just **press and hold down the `ESC` key**. The system loop watchdog will cleanly halt production at the current step, safeguard your environment variables, restore absolute visibility to all artboard modules, and alert you with a confirmation popup.

---

## 📝 License

Distributed under the MIT License. See `LICENSE` for more information.

---

## 👨‍💻 Author

**André Barbosa de Amaral** Senior Systems Infrastructure Engineer & Automation Developer