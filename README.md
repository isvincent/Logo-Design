# 🎨 Logo 提示詞 JSON 編輯器

> AIGC 視覺設計應用：以視覺化、互動式介面編輯「生成式 AI 繪製 Logo」用的結構化 JSON 提示詞。

這個網頁依據講義〈Logo 設計提示詞模組〉的四層架構（**品牌定位層／視覺風格層／技術規格層／風格控制語言**）與 **A–E 提示詞模組**設計，讓老師與學生不需要手動改 JSON，就能用下拉式選單或自行輸入完成 Logo 提示詞，並一鍵產生 Gemini／Sora 可用的提示詞。

純 HTML + CSS + JavaScript，**不需安裝任何套件、不需建置**，可直接部署到 GitHub Pages，並支援 PWA 離線使用。

---

## ✨ 功能特色

| 功能 | 說明 |
| --- | --- |
| 🌈 多彩視覺 | 13 個章節各有專屬主題色、插圖橫幅與進度色條；每個欄位、選項與標籤都附圖示 |
| 🖼️ 圖片選擇卡 | Logo 類型、構圖方式、版面比例、背景、色彩方向提供示意圖，點圖即套用（仍可下拉或自行輸入） |
| 📂 上傳 JSON | 按「上傳 JSON」、`Ctrl/⌘ + O`，或直接把檔案**拖放**到網頁上 |
| 📝 逐項編輯 | 13 個章節、所有欄位都可修改；每個欄位提供**下拉式選單**，也可**自行輸入** |
| ☑️ 多選標籤 | 陣列欄位（如素養關鍵詞、風格、負面提示詞）用勾選式下拉選單，可拖曳排序、Enter 新增自訂值 |
| 🌈 色彩系統 | 色塊取色器＋色碼＋色票下拉（選色票名稱會自動帶入色碼） |
| 🧩 物件清單 | 象徵意象、輔色、修訂紀錄可新增、刪除、上下移動 |
| ✨ 產生提示詞 | 依目前設定自動產生 **Gemini 中文／Gemini 英文／Sora 英文** 三組提示詞，可一鍵複製 |
| 👁️ 即時預覽 | 「設計摘要」卡片即時呈現品牌名稱、色票、象徵與規格；「JSON 原始碼」可直接編修後套用 |
| 📊 完成度 | 側欄顯示各章節完成度與整體百分比 |
| 🎒 教師版／學生版 | `meta.mode` 設為 `student` 時自動隱藏進階欄位 |
| 💾 儲存 JSON | 按「儲存 JSON」或 `Ctrl/⌘ + S` 下載修改後的檔案（UTF-8、縮排 2 格） |
| 🔐 自動暫存 | 編輯內容自動存在瀏覽器（localStorage），重新開啟不會遺失；未知欄位會原樣保留 |

### ⚙️ 顯示與操作設定（七大切換）

點右上角 ⚙️（手機版在底部列）開啟：

1. **全螢幕**：開啟／關閉
2. **音效**：開啟／關閉（操作回饋音，以 Web Audio 即時合成，無音檔）
3. **裝置**：自動／手機／平板／電腦（非自動時會在大螢幕上模擬該裝置寬度）
4. **版面**：自動／直式／橫式
5. **語言**：繁體中文／English（介面與下拉選項同步切換）
6. **字體**：縮小／標準／放大
7. **色系**：跟隨系統／亮色／暗色

設定會保存在瀏覽器中，下次開啟自動套用。

---

## 📁 專案結構

```
logo-json-editor/
├── index.html              # 首頁（App 外框、工具列、設定抽屜）
├── manifest.webmanifest    # PWA 設定（名稱、圖示、顯示模式）
├── sw.js                   # Service Worker（離線快取，網路優先）
├── README.md               # 說明文件
├── .gitignore
├── css/
│   └── style.css           # 樣式（RWD、亮／暗色、字體大小、裝置模擬）
├── js/
│   ├── i18n.js             # 介面文字（繁中／英文）
│   ├── schema.js           # 欄位定義、下拉選項、色票、空白範本與範例
│   └── app.js              # 主程式（編輯元件、預覽、提示詞產生器、設定）
├── images/
│   ├── sections/           # 13 個章節的插圖橫幅（SVG）
│   └── picker/             # 圖片選擇卡示意圖（Logo 類型、構圖、比例、背景、色系）
├── examples/
│   └── sample.json         # 範例 JSON（閱讀樂讀）
└── icons/
    ├── icon.svg            # 向量圖示（favicon）
    ├── icon-192.png        # PWA 圖示
    ├── icon-512.png        # PWA 圖示
    ├── maskable-512.png    # Android 可遮罩圖示
    └── apple-touch-icon.png# iOS 主畫面圖示
```

---

## 🗂️ JSON 結構與章節對照

| 章節 | JSON 欄位 | 對應講義 |
| --- | --- | --- |
| 🗂️ 專案資訊 | `meta` | 使用模式、目標模型（Logo 建議優先 Gemini） |
| 🎯 一、品牌定位層 | `brand_strategy` | 品牌性格、目標族群、核心價值、素養關鍵詞、願景 |
| 💡 A. 設計核心定義 | `design_core` | 象徵意象、情感氛圍、風格比喻 |
| 🎨 二、視覺風格層 | `visual_style` | Logo 類型（Wordmark / Icon Mark / Combination Mark…）、設計風格 |
| 🌈 色彩設定 | `color_system` | 主色、輔色、色彩情緒、漸層、單色版本 |
| 🔤 字體風格 | `typography` | 是否含文字、字體、字距、隱性融入字母 |
| 📐 C. 構圖與造型語彙 | `composition` | 構圖、對稱、負形設計、可拆分 icon |
| 🛠️ 三、技術規格層 | `technical_specs` | 比例、背景、Favicon、深底版、延伸應用、輸出品質 |
| 🧩 四、風格控制語言 | `style_control_terms` | vector logo、flat design、crisp edges… |
| 🚫 負面提示詞 | `negative_prompt` | 不希望出現的元素 |
| 📦 E. 輸出需求 | `output_requests` | 版本數、設計理念說明字數與重點 |
| 📝 學習反思與修訂 | `learning_reflection`、`revision_notes` | 概念說明＋自評修正（可為 `null`） |
| ✨ 生成提示詞 | `prompt` | `gemini_zh`、`gemini_en`、`sora_en` |

> 上傳的 JSON 若缺少欄位，會自動補上空白欄位；若有本編輯器不認識的欄位，會**原樣保留**並一併儲存。

---

## 🚀 使用方式

### 本機使用

- **直接開啟**：雙擊 `index.html` 即可使用全部編輯功能（此時不會啟用 PWA 離線功能）。
- **本機伺服器**（建議，可測試 PWA）：

```powershell
python -m http.server 8000
```

然後開啟 <http://localhost:8000>。

### 部署到 GitHub Pages

1. 在 GitHub 建立新的 repository（例如 `logo-json-editor`）。
2. 上傳本專案所有檔案（保持上方資料夾結構，`index.html` 位於根目錄）：

```powershell
git init
```

```powershell
git add .
```

```powershell
git commit -m "Logo 提示詞 JSON 編輯器"
```

```powershell
git branch -M main
```

```powershell
git remote add origin https://github.com/<你的帳號>/logo-json-editor.git
```

```powershell
git push -u origin main
```

3. 到 repository 的 **Settings → Pages**，Source 選 **Deploy from a branch**，Branch 選 `main`、資料夾 `/ (root)`，按 Save。
4. 約一分鐘後即可在 `https://<你的帳號>.github.io/logo-json-editor/` 使用。

> 所有路徑皆為相對路徑，放在子目錄（GitHub Pages 專案頁）也能正常運作。

### 安裝為 App（PWA）

- **電腦（Chrome / Edge）**：網址列右側的「安裝」圖示，或工具列出現的「安裝 App」按鈕。
- **Android**：瀏覽器選單 →「安裝應用程式／加到主畫面」。
- **iPhone / iPad（Safari）**：分享 →「加入主畫面」。

安裝後可離線開啟；線上時會自動取得最新版本。

---

## 🧑‍🏫 教學使用建議

1. 老師以「教師版」示範完整結構，學生用「學生版」填寫精簡欄位。
2. 填完後到「✨ 生成提示詞」產生提示詞，貼到 Gemini（Logo 建議優先）或 Sora。
3. 依講義建議先產生 **3–5 個版本**，再到「📝 學習反思與修訂」寫下概念說明與自評修正。
4. 每次修正後把 `meta.version` +1、新增一筆修訂紀錄，再儲存 JSON，保留設計思考歷程。

> 小提醒：自動產生英文提示詞時，下拉選單中的預設選項會自動翻譯；**自行輸入的中文內容會原樣放入**，可在產生後手動修改英文提示詞。

---

## ⌨️ 快捷鍵

| 按鍵 | 功能 |
| --- | --- |
| `Ctrl/⌘ + S` | 儲存 JSON |
| `Ctrl/⌘ + O` | 上傳 JSON |
| `↓` | 在輸入框中開啟下拉選單 |
| `↑` `↓` `Enter` | 在選單中移動與選取 |
| `Enter` | 標籤欄位新增自訂值 |
| `Esc` | 關閉選單、設定或預覽面板 |

---

## 🛠️ 自訂與維護

- **新增下拉選項**：編輯 `js/schema.js` 中欄位的 `opts`，格式 `["中文", "English"]`。
- **新增欄位**：在 `SECTIONS` 對應章節加入 `{ p: 'json.路徑', type: 'combo', zh: '標籤', en: 'Label', opts: [...] }`，並在 `BLANK` 範本補上預設值。
  支援的 `type`：`text`、`textarea`、`combo`、`tags`、`bool`、`number`、`date`、`color`、`colorlist`、`objlist`、`nullobj`、`prompts`。
- **新增色票**：編輯 `js/schema.js` 的 `PALETTE`。
- **章節顏色／圖示**：編輯 `js/schema.js` 的 `SECTION_COLORS`、`FIELD_ICONS`、`OPT_ICONS`。
- **圖片選擇卡**：在 `PICKERS` 加入 `{ v: '值', en: 'English', img: '檔名' }`，並把 `檔名.svg` 放到 `images/picker/`。
- **更新網站後**：把 `sw.js` 中的 `CACHE` 版本號加 1，並同步把 `index.html` 與 `sw.js` 裡 CSS／JS 網址的 `?v=` 數字加 1，讓瀏覽器與離線快取都取得新版。

---

## 🌐 瀏覽器支援

Chrome、Edge、Safari、Firefox 近兩年版本。全螢幕功能在 iPhone Safari 上受系統限制可能無法使用。

## 📄 授權

本專案程式碼可自由用於教學與非商業用途。
