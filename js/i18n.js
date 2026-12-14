/* i18n.js — 介面文字（繁體中文／英文） */
window.I18N = {
  zh: {
    appTitle: 'Logo 提示詞 JSON 編輯器',
    appSub: 'AIGC 視覺設計應用 · 結構化 Logo Prompt',
    upload: '上傳 JSON', sample: '載入範例', blank: '新增空白', save: '儲存 JSON', settings: '顯示與操作設定', setShort: '設定',
    preview: '預覽', summary: '設計摘要', json: 'JSON 原始碼', apply: '套用修改', copy: '複製', copied: '已複製到剪貼簿',
    prev: '上一節', next: '下一節', add: '新增', remove: '移除', enable: '啟用', disabled: '未啟用（儲存為 null）',
    chooseOrType: '選擇或自行輸入…', typeAndEnter: '自行輸入後按 Enter，或從選單勾選', openList: '開啟選單', noOpts: '沒有符合的選項，按 Enter 直接使用輸入內容',
    emptyTags: '尚未選擇', emptyList: '目前沒有項目', loaded: '已載入檔案', loadedSample: '已載入範例', loadedBlank: '已建立空白檔案',
    saved: '已儲存 JSON 檔', invalidJson: 'JSON 格式錯誤', warnSchema: '這個 JSON 與 Logo 結構不完全相符，已保留原始欄位並補上缺少的欄位。',
    confirmGenerate: '依目前設定重新產生三組提示詞？現有提示詞內容會被覆蓋。', confirmReplace: '目前的修改將被取代，確定繼續？',
    cancel: '取消', ok: '確定', dropHere: '放開以載入 JSON 檔', install: '安裝 App', progress: '完成度',
    unsaved: '尚未儲存', allSaved: '已自動暫存', generate: '依目前設定產生提示詞', clear: '清空', chars: '字',
    rawHint: '可直接修改原始 JSON，按「套用修改」更新表單。', applied: '已套用 JSON 修改',
    studentHint: '學生版：已隱藏進階欄位。將「使用模式」切換為教師版即可顯示全部欄位。',
    max: '建議最多 {n} 個', pickColor: '從色票選擇', colorName: '色彩名稱', hex: '色碼',
    notSupported: '此裝置或瀏覽器不支援', fileName: '檔名', reflectOff: '尚未啟用學習反思',
    sumBrand: '品牌', sumAudience: '目標族群', sumSymbols: '象徵意象', sumStyle: '風格', sumPalette: '色彩', sumTech: '技術規格', sumModel: '目標模型',
    offline: '已可離線使用', updated: '已更新至新版本，重新整理即可套用',
    set: {
      title: '⚙️ 顯示與操作設定', close: '關閉',
      fullscreen: '全螢幕', sound: '音效', device: '裝置', orient: '版面', lang: '語言', font: '字體', theme: '色系',
      on: '開啟', off: '關閉', auto: '自動', mobile: '手機', tablet: '平板', desktop: '電腦',
      portrait: '直式', landscape: '橫式', zh: '繁體中文', en: 'English',
      small: '縮小', normal: '標準', large: '放大', system: '跟隨系統', light: '亮色', dark: '暗色',
      note: '設定會自動保存在此瀏覽器中。「裝置」與「版面」選擇非自動時，會模擬該裝置的版面寬度。'
    }
  },
  en: {
    appTitle: 'Logo Prompt JSON Editor',
    appSub: 'AIGC Visual Design · Structured Logo Prompts',
    upload: 'Upload JSON', sample: 'Load sample', blank: 'New blank', save: 'Save JSON', settings: 'Display & controls', setShort: 'Settings',
    preview: 'Preview', summary: 'Design brief', json: 'JSON source', apply: 'Apply changes', copy: 'Copy', copied: 'Copied to clipboard',
    prev: 'Previous', next: 'Next', add: 'Add', remove: 'Remove', enable: 'Enable', disabled: 'Disabled (saved as null)',
    chooseOrType: 'Choose or type…', typeAndEnter: 'Type and press Enter, or tick items in the menu', openList: 'Open menu', noOpts: 'No matches — press Enter to use your text',
    emptyTags: 'Nothing selected', emptyList: 'No items yet', loaded: 'File loaded', loadedSample: 'Sample loaded', loadedBlank: 'Blank file created',
    saved: 'JSON file saved', invalidJson: 'Invalid JSON', warnSchema: 'This JSON does not fully match the logo schema. Original keys were kept and missing ones added.',
    confirmGenerate: 'Regenerate all three prompts from the current settings? Existing prompts will be overwritten.', confirmReplace: 'Your current edits will be replaced. Continue?',
    cancel: 'Cancel', ok: 'OK', dropHere: 'Drop to load the JSON file', install: 'Install app', progress: 'Completion',
    unsaved: 'Not saved', allSaved: 'Auto-saved', generate: 'Generate prompts from settings', clear: 'Clear', chars: 'chars',
    rawHint: 'Edit the raw JSON and press "Apply changes" to update the form.', applied: 'JSON changes applied',
    studentHint: 'Student mode: advanced fields are hidden. Switch Mode to Teacher to see every field.',
    max: 'Up to {n} recommended', pickColor: 'Pick from palette', colorName: 'Color name', hex: 'Hex',
    notSupported: 'Not supported on this device or browser', fileName: 'File', reflectOff: 'Learning reflection is not enabled',
    sumBrand: 'Brand', sumAudience: 'Audience', sumSymbols: 'Symbols', sumStyle: 'Style', sumPalette: 'Palette', sumTech: 'Specs', sumModel: 'Models',
    offline: 'Ready to work offline', updated: 'A new version is ready — reload to apply',
    set: {
      title: '⚙️ Display & Controls', close: 'Close',
      fullscreen: 'Fullscreen', sound: 'Sound', device: 'Device', orient: 'Layout', lang: 'Language', font: 'Font size', theme: 'Theme',
      on: 'On', off: 'Off', auto: 'Auto', mobile: 'Phone', tablet: 'Tablet', desktop: 'Desktop',
      portrait: 'Portrait', landscape: 'Landscape', zh: '繁體中文', en: 'English',
      small: 'Small', normal: 'Normal', large: 'Large', system: 'System', light: 'Light', dark: 'Dark',
      note: 'Settings are saved in this browser. A non-auto Device or Layout simulates that screen width.'
    }
  }
};
