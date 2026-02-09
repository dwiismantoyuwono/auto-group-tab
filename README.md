# Auto Group Tabs

**Auto Group Tabs** is a productivity-focused Browser Extension designed to organize your cluttered tab bar automatically. It uses deterministic heuristics (based on domains and keywords) to group related tabs together, keeping your workspace clean and organized.

## 🚀 Features

### 1. Smart Preview & Grouping
*   **What it does:** Scans all your open tabs and proposes a logical grouping structure based on their content (e.g., "YouTube" -> Media, "GitHub" -> Development).
*   **How it works:** It presents a visual preview of the proposed groups *before* any changes are made, so you are always in control.

### 2. Manual Customization
*   **Rename Groups:** Don't like the default name? Click on any group header in the popup (e.g., "Development") and rename it to whatever you want (e.g., "Project X").
*   **Drag & Drop:** Easily move tabs between groups or reorder them within the popup interface before applying the changes.

### 3. Selective Organization
*   **Group / Ungroup:** Each category has its own controls. You can "Group" a specific category to organize just those tabs, or "Ungroup" them to release them back.
*   **Smart Detection:** The extension detects if tabs are already grouped and offers the appropriate action.
*   **Auto-Scroll:** Dragging tabs to the edge of the popup automatically scrolls the list for easier management.

### 4. Privacy Focused
*   **Local Processing:** All heuristic logic happens directly in existing browser, specifically in the popup context.
*   **No background script:** The extension is lightweight and event-driven. It does not run in the background, consuming zero memory when not in use.

## 📦 Installation (Developer Mode)

Since this is a custom extension, install it via Load Unpacked:

1.  Clone this repository or download the ZIP.
2.  Open your browser's extensions page (e.g., `chrome://extensions`, `brave://extensions`).
3.  Enable **Developer mode** (toggle switch in the top right).
4.  Click **Load unpacked**.
5.  Select the `auto-group-tab` folder from this project.
6.  The extension is now installed!

## 🛠️ Usage Guide

1.  **Open the Popup:** Click the extension icon in your toolbar.
2.  **Review:** The popup will show a preview of how your tabs will be grouped.
3.  **Customize (Optional):**
    *   **Rename:** Click a group name to edit it.
    *   **Move:** Drag tab items to different groups.
4.  **Confirm:** Click **"Apply Grouping"**.
5.  **Done!** Your tabs are now organized.

## ⚠️ Known Limitations
*   **Ungrouped Tabs:** Tabs that don't match any known category key (e.g., a random blog) will be placed in "Uncategorized". You can drag them to a named group manually in the popup.

## Credits
*  Gemini (AI)
