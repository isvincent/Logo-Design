/* =========================================================
 * schema.js — Logo 提示詞 JSON 的欄位定義與下拉選項
 * 依據「Logo設計.pdf」的四層架構（品牌定位／視覺風格／技術規格／風格控制語言）
 * 與 A–E 提示詞模組整理而成。
 *
 * 選項寫法：
 *   "文字"                    → 中英文相同
 *   ["中文", "English"]       → 依介面語言顯示並填入
 *   {v:"值", zh:"中文", en:"English"} → 固定填入 v，僅顯示文字不同
 * ========================================================= */
(function () {
  'use strict';

  /* ---------- 常用色票（色彩系統用） ---------- */
  const PALETTE = [
    { zh: '陽光黃', en: 'Sunshine Yellow', hex: '#FFC83D' },
    { zh: '天空藍', en: 'Sky Blue', hex: '#3FA9F5' },
    { zh: '珊瑚橘', en: 'Coral Orange', hex: '#FF7B54' },
    { zh: '深藍', en: 'Deep Navy', hex: '#1B3A6B' },
    { zh: '亮青', en: 'Bright Cyan', hex: '#19C3D6' },
    { zh: '科技藍', en: 'Tech Blue', hex: '#2563EB' },
    { zh: '自然綠', en: 'Nature Green', hex: '#3BA55C' },
    { zh: '薄荷綠', en: 'Mint Green', hex: '#5ED6B4' },
    { zh: '知性灰', en: 'Intellectual Gray', hex: '#6B7280' },
    { zh: '薰衣草紫', en: 'Lavender', hex: '#9B7FE6' },
    { zh: '櫻花粉', en: 'Sakura Pink', hex: '#FF8FB1' },
    { zh: '桃紅', en: 'Magenta', hex: '#E0246C' },
    { zh: '酒紅', en: 'Burgundy', hex: '#8C1C3B' },
    { zh: '大地棕', en: 'Earth Brown', hex: '#8B5E3C' },
    { zh: '暖米白', en: 'Warm Ivory', hex: '#F5EEDC' },
    { zh: '墨黑', en: 'Ink Black', hex: '#222222' },
    { zh: '純白', en: 'Pure White', hex: '#FFFFFF' }
  ];

  /* ---------- 欄位定義 ----------
   * type: text | textarea | combo | tags | bool | number | date | color | colorlist | objlist | nullobj | prompts
   * wide: 佔滿整列；adv: 學生版隱藏的進階欄位；nullable: 空白時存成 null
   */
  const SECTIONS = [
    {
      id: 'meta', icon: '🗂️', zh: '專案資訊', en: 'Project Info',
      dzh: '紀錄版本、使用模式與預計使用的 AI 模型。', den: 'Version, mode and the target AI models.',
      fields: [
        { p: 'meta.mode', type: 'combo', zh: '使用模式', en: 'Mode',
          hzh: '教師版提供完整結構化欄位；學生版會隱藏進階欄位。', hen: 'Teacher shows every field; Student hides advanced ones.',
          opts: [{ v: 'teacher', zh: '教師版（完整結構化）', en: 'Teacher (full structure)' }, { v: 'student', zh: '學生版（精簡操作）', en: 'Student (simplified)' }] },
        { p: 'meta.target_model', type: 'tags', zh: '目標 AI 模型', en: 'Target AI models',
          hzh: 'PDF 建議：Logo 優先使用 Gemini；Sora 適合品牌形象影片。', hen: 'Gemini is recommended for logos; Sora suits brand videos.',
          opts: ['Gemini', 'Sora', 'ChatGPT (GPT Image)', 'Midjourney', 'Adobe Firefly', 'Stable Diffusion', 'Canva AI', 'Copilot Designer'] },
        { p: 'meta.version', type: 'number', zh: '版本號', en: 'Version', min: 1 },
        { p: 'meta.created_at', type: 'date', zh: '建立日期', en: 'Created at' },
        { p: 'meta.author', type: 'combo', nullable: true, zh: '作者', en: 'Author', opts: [['教師', 'Teacher'], ['學生', 'Student'], ['設計小組', 'Design team']] },
        { p: 'meta.schema_version', type: 'combo', zh: '結構版本', en: 'Schema version', adv: true, opts: ['1.0'] }
      ]
    },
    {
      id: 'brand', icon: '🎯', zh: '一、品牌定位層', en: '1 · Brand Strategy',
      dzh: '最核心的一層：沒有品牌定位，設計會漂浮。', den: 'The core layer — without it the design floats.',
      fields: [
        { p: 'brand_strategy.brand_name', type: 'combo', zh: '品牌／課程名稱', en: 'Brand / course name', opts: [['閱讀樂讀', 'Happy Reading'], ['探究實驗室', 'Inquiry Lab'], ['未來學堂', 'Future Academy']] },
        { p: 'brand_strategy.theme_core', type: 'combo', zh: '主題／精神核心', en: 'Core theme',
          hzh: '品牌或課程的核心理念、價值或願景。', hen: 'Core idea, value or vision.',
          opts: [['快樂閱讀', 'Joyful reading'], ['探究學習', 'Inquiry-based learning'], ['創新思考', 'Innovative thinking'], ['永續發展', 'Sustainability'], ['科技未來', 'Tech & future'], ['品格成長', 'Character growth'], ['跨域整合', 'Interdisciplinary learning']] },
        { p: 'brand_strategy.competency_keywords', type: 'tags', zh: '能力或素養關鍵詞（2–3 個）', en: 'Competency keywords (2–3)', max: 3,
          opts: [['閱讀興趣', 'reading interest'], ['想像力', 'imagination'], ['自主學習', 'self-directed learning'], ['成長', 'growth'], ['創意', 'creativity'], ['學習', 'learning'], ['探索', 'exploration'], ['科技', 'technology'], ['青春', 'youth'], ['專業', 'professionalism'], ['合作溝通', 'collaboration'], ['批判思考', 'critical thinking'], ['問題解決', 'problem solving'], ['美感素養', 'aesthetic literacy'], ['數位素養', 'digital literacy']] },
        { p: 'brand_strategy.vision', type: 'textarea', wide: true, zh: '想傳達的價值或願景', en: 'Vision / value',
          opts: [['讓閱讀成為高中生每天都想做的快樂小事', 'Make reading a joyful daily habit for teens'], ['培養面向未來的探究與創新能力', 'Build future-ready inquiry and innovation skills'], ['讓每位學生都能找到自己的學習節奏', 'Help every student find their own learning rhythm']] },
        { p: 'brand_strategy.personality.traits', type: 'tags', zh: '品牌性格', en: 'Brand personality',
          opts: [['專業', 'professional'], ['溫暖', 'warm'], ['科技感', 'tech-savvy'], ['藝術感', 'artistic'], ['極簡', 'minimal'], ['教育感', 'educational'], ['活潑青春', 'lively and youthful'], ['穩重可靠', 'steady and reliable'], ['創新前衛', 'innovative'], ['親切友善', 'friendly']] },
        { p: 'brand_strategy.personality.energy', type: 'combo', zh: '穩重還是活潑？', en: 'Steady or lively?', opts: [['活潑', 'lively'], ['穩重', 'steady'], ['平衡', 'balanced']] },
        { p: 'brand_strategy.personality.locality', type: 'combo', zh: '國際化還是在地感？', en: 'Global or local?', adv: true, opts: [['國際化', 'internationally readable'], ['在地感', 'local character'], ['兼具國際與在地', 'global with local character']] },
        { p: 'brand_strategy.target_audience.group', type: 'combo', zh: '目標族群', en: 'Target audience',
          opts: [['高中學生', 'high school students'], ['國中學生', 'junior high students'], ['國小學生', 'elementary students'], ['大學生', 'college students'], ['高中師生', 'high school teachers and students'], ['教師', 'teachers'], ['家長', 'parents'], ['企業客戶', 'business clients'], ['社會大眾', 'general public']] },
        { p: 'brand_strategy.target_audience.age_range', type: 'combo', zh: '年齡層', en: 'Age range', opts: [['6–12 歲', 'aged 6–12'], ['12–15 歲', 'aged 12–15'], ['15–18 歲', 'aged 15–18'], ['18–22 歲', 'aged 18–22'], ['成人', 'adults'], ['全年齡', 'all ages']] },
        { p: 'brand_strategy.target_audience.tech_familiarity', type: 'combo', zh: '科技熟悉度', en: 'Tech familiarity', adv: true, opts: [['高', 'high'], ['中', 'medium'], ['低', 'low']] },
        { p: 'brand_strategy.core_values', type: 'tags', zh: '核心價值', en: 'Core values',
          opts: [['創新', 'innovation'], ['信任', 'trust'], ['探究', 'inquiry'], ['成長', 'growth'], ['未來感', 'futurism'], ['樂趣', 'fun'], ['探索', 'exploration'], ['合作', 'collaboration'], ['永續', 'sustainability'], ['關懷', 'care']] }
      ]
    },
    {
      id: 'core', icon: '💡', zh: 'A. 設計核心定義', en: 'A · Design Core',
      dzh: '可視覺化的關鍵符號、情感氛圍與風格比喻。', den: 'Visual symbols, emotional atmosphere and style metaphor.',
      fields: [
        { p: 'design_core.symbols', type: 'objlist', wide: true, zh: '象徵意象', en: 'Symbols',
          hzh: '物件、抽象概念或自然元素，並說明其意涵。', hen: 'Objects, abstract ideas or natural elements with meanings.',
          item: { element: '', meaning: '' },
          sub: [
            { k: 'element', zh: '元素', en: 'Element', opts: [['翻開的書', 'an open book'], ['書本', 'a book'], ['本子', 'a notebook'], ['線條', 'flowing lines'], ['翅膀', 'wings'], ['光線', 'rays of light'], ['羽毛', 'a feather'], ['AI 電路', 'AI circuit lines'], ['抽象視覺眼睛', 'an abstract eye'], ['紙飛機', 'a paper airplane'], ['樹苗', 'a sprout'], ['燈泡', 'a light bulb'], ['星星', 'stars'], ['地球', 'a globe'], ['鉛筆', 'a pencil']] },
            { k: 'meaning', zh: '意涵', en: 'Meaning', opts: [['知識之門', 'a gateway to knowledge'], ['成長', 'growth'], ['連結', 'connection'], ['飛翔', 'flight'], ['探索', 'exploration'], ['洞察', 'insight'], ['創意', 'creativity'], ['希望', 'hope'], ['想像力起飛', 'imagination taking off'], ['快樂閱讀', 'joyful reading']] }
          ] },
        { p: 'design_core.emotional_atmosphere', type: 'tags', zh: '情感氛圍', en: 'Emotional atmosphere',
          opts: [['青春', 'youthful'], ['專業', 'professional'], ['科技感', 'techy'], ['溫暖', 'warm'], ['愉快', 'cheerful'], ['活力', 'energetic'], ['沉穩', 'calm'], ['未來感', 'futuristic'], ['簡潔', 'clean'], ['療癒', 'soothing']] },
        { p: 'design_core.style_metaphor', type: 'textarea', wide: true, zh: '風格比喻（像＿＿一樣的感覺）', en: 'Style metaphor ("feels like…")',
          hzh: '在 Sora 中適度增加情境氛圍與風格比喻，可提升生成一致性。', hen: 'Metaphors improve consistency, especially for Sora.',
          opts: [['像下課鐘響後翻開一本喜歡的書那樣輕快', 'as light as opening a favorite book after the school bell'], ['像清晨陽光灑進教室一樣溫暖', 'as warm as morning sun in a classroom'], ['像星空中的導航光點一樣指引方向', 'like guiding stars in the night sky']] }
      ]
    },
    {
      id: 'style', icon: '🎨', zh: '二、視覺風格層', en: '2 · Visual Style',
      dzh: '這層決定設計方向：Logo 類型與風格。', den: 'This layer sets the direction: logo type and style.',
      fields: [
        { p: 'visual_style.logo_type', type: 'combo', zh: 'Logo 類型', en: 'Logo type',
          opts: [{ v: 'Wordmark', zh: '純文字標', en: 'Wordmark' }, { v: 'Icon Mark', zh: '圖像標', en: 'Icon Mark' }, { v: 'Combination Mark', zh: '結合標', en: 'Combination Mark' }, { v: 'Abstract Mark', zh: '抽象符號', en: 'Abstract Mark' }, { v: 'Badge', zh: '徽章式', en: 'Badge' }] },
        { p: 'visual_style.styles', type: 'tags', wide: true, zh: '設計風格（擇一或混合）', en: 'Styles (one or mixed)',
          opts: [['極簡風格', 'minimalist'], ['扁平化設計', 'flat design'], ['幾何構成', 'geometric'], ['現代設計', 'modern'], ['手繪感', 'hand-drawn'], ['插畫風', 'illustrative'], ['科技未來感', 'futuristic tech'], ['數位感', 'digital'], ['線性圖標', 'line icon style'], ['輕 3D 立體', 'soft light 3D'], ['圓潤造型', 'rounded shapes'], ['徽章式', 'badge style']] }
      ]
    },
    {
      id: 'color', icon: '🌈', zh: '色彩設定', en: 'Color System',
      dzh: '不要只說「藍色」，請具體指定主色、輔色與色碼。', den: 'Be specific: primary, secondary and hex codes.',
      fields: [
        { p: 'color_system.scheme', type: 'combo', zh: '色彩方向', en: 'Color scheme', opts: [['單色系', 'monochromatic'], ['雙色對比', 'two-color contrast'], ['多彩青春系', 'vibrant multicolor'], ['2–3 色系', '2–3 color palette']] },
        { p: 'color_system.saturation', type: 'combo', zh: '飽和度', en: 'Saturation', opts: [['高飽和', 'high saturation'], ['中等飽和', 'medium saturation'], ['柔和低彩度', 'soft, muted tones']] },
        { p: 'color_system.primary', type: 'color', wide: true, zh: '主色（Primary color）', en: 'Primary color' },
        { p: 'color_system.secondary', type: 'colorlist', wide: true, zh: '輔色（Secondary color）', en: 'Secondary colors' },
        { p: 'color_system.color_emotion', type: 'textarea', wide: true, zh: '色彩情緒', en: 'Color emotion',
          opts: [['科技藍帶出理性與未來感', 'tech blue conveys logic and the future'], ['自然綠象徵成長與永續', 'nature green symbolizes growth and sustainability'], ['知性灰呈現沉穩專業', 'intellectual gray feels calm and professional']] },
        { p: 'color_system.avoid_colors', type: 'tags', zh: '避免的顏色', en: 'Colors to avoid', opts: [['螢光色', 'neon colors'], ['純黑', 'pure black'], ['灰暗色調', 'dull dark tones'], ['紅色', 'red'], ['過多顏色', 'too many colors']] },
        { p: 'color_system.gradient', type: 'combo', zh: '漸層', en: 'Gradient', opts: [['避免複雜漸層', 'no complex gradients'], ['不使用漸層（平塗）', 'flat colors only'], ['可使用柔和漸層', 'subtle soft gradients allowed']] },
        { p: 'color_system.monochrome_version', type: 'bool', zh: '需提供單色版本（黑白適應性）', en: 'Monochrome version required' }
      ]
    },
    {
      id: 'type', icon: '🔤', zh: '字體風格', en: 'Typography',
      dzh: '決定 Logo 是否含文字，以及字體與字距。', den: 'Text inside the logo, font style and spacing.',
      fields: [
        { p: 'typography.include_text', type: 'bool', zh: '是否包含文字', en: 'Include text' },
        { p: 'typography.text_content', type: 'combo', zh: '文字內容', en: 'Text content', opts: [['閱讀樂讀', 'Happy Reading']] },
        { p: 'typography.font_style', type: 'combo', zh: '字體風格', en: 'Font style',
          opts: [['無襯線（Sans-serif）', 'sans-serif'], ['手寫風', 'handwritten'], ['幾何字體', 'geometric typeface'], ['現代感細字', 'modern thin type'], ['粗體穩重感', 'bold, solid type'], ['圓體', 'rounded typeface'], ['襯線（Serif）', 'serif']] },
        { p: 'typography.letter_spacing', type: 'combo', zh: '字距', en: 'Letter spacing', adv: true, opts: [['緊密', 'tight'], ['標準', 'standard'], ['略微拉寬', 'slightly wide'], ['拉寬', 'wide']] },
        { p: 'typography.hidden_letterform.enabled', type: 'bool', zh: '隱性融入字母或符號', en: 'Hidden letterform',
          hzh: '若不含文字，是否把英文字首、縮寫融入圖形。', hen: 'Blend initials or abbreviations into the icon.', adv: true },
        { p: 'typography.hidden_letterform.letters', type: 'combo', nullable: true, zh: '融入的字母／縮寫', en: 'Letters / abbreviation', adv: true, opts: ['R', 'HR', 'L', 'AI', 'STEM'] },
        { p: 'typography.hidden_letterform.method', type: 'combo', nullable: true, zh: '融入方式', en: 'Method', adv: true,
          opts: [['融入圖形負空間', 'hidden in negative space'], ['字首縮寫變形', 'stylized initials'], ['以線條構成字母', 'letters formed by lines'], ['概念字形', 'conceptual letterform']] }
      ]
    },
    {
      id: 'comp', icon: '📐', zh: 'C. 構圖與造型語彙', en: 'C · Composition',
      dzh: '構圖方式與造型要求：可縮放、易辨識、適用小尺寸。', den: 'Layout and form: scalable, recognizable, small-size friendly.',
      fields: [
        { p: 'composition.layout', type: 'combo', wide: true, zh: '構圖方式', en: 'Layout',
          opts: [['對稱中心構圖（圖示在上、文字在下）', 'centered symmetric, icon above and text below'], ['左圖右文水平構圖', 'horizontal, icon left and text right'], ['中心構圖', 'centered composition'], ['抽象符號化', 'abstract symbol'], ['圓形徽章構圖', 'circular badge'], ['負形設計（negative space）', 'negative space design']] },
        { p: 'composition.symmetry', type: 'combo', zh: '對稱方式', en: 'Symmetry', adv: true, opts: [['左右對稱', 'left-right symmetry'], ['上下對稱', 'top-bottom symmetry'], ['放射對稱', 'radial symmetry'], ['不對稱平衡', 'asymmetric balance']] },
        { p: 'composition.negative_space', type: 'bool', zh: '使用負形設計', en: 'Use negative space' },
        { p: 'composition.detachable_icon', type: 'bool', zh: '圖示可獨立拆分（icon）', en: 'Detachable icon' }
      ]
    },
    {
      id: 'tech', icon: '🛠️', zh: '三、技術規格層', en: '3 · Technical Specs',
      dzh: '很多人忽略的一層：比例、背景、延伸應用與輸出品質。', den: 'Often ignored: ratio, background, uses and quality.',
      fields: [
        { p: 'technical_specs.aspect_ratio', type: 'combo', zh: '版面比例', en: 'Aspect ratio', opts: [['1:1', '1:1'], ['16:9（橫式）', '16:9'], ['4:3（橫式）', '4:3'], ['3:4（直式）', '3:4'], ['9:16（直式）', '9:16']] },
        { p: 'technical_specs.background', type: 'combo', zh: '背景', en: 'Background', opts: [['透明背景', 'transparent background'], ['白底', 'white background'], ['純色背景', 'solid color background'], ['深色背景', 'dark background']] },
        { p: 'technical_specs.dark_background_variant', type: 'bool', zh: '提供深底可適應版', en: 'Dark background variant', adv: true },
        { p: 'technical_specs.favicon_ready', type: 'bool', zh: '可作為網站圖示（Favicon）', en: 'Favicon ready', adv: true },
        { p: 'technical_specs.applications', type: 'tags', wide: true, zh: '可延伸應用', en: 'Applications',
          opts: [['簡報', 'slides'], ['網站', 'websites'], ['海報', 'posters'], ['教材封面', 'textbook covers'], ['App icon', 'app icons'], ['社群頭像', 'social avatars'], ['簡報角落水印', 'slide watermarks'], ['印刷品', 'print'], ['識別證', 'badges']] },
        { p: 'technical_specs.quality', type: 'tags', wide: true, zh: '輸出品質', en: 'Output quality',
          opts: [['高解析度', 'high resolution'], ['乾淨邊緣', 'crisp clean edges'], ['向量感（vector-like）', 'vector-like'], ['可列印性', 'print-friendly'], ['專業品牌識別等級', 'professional brand identity quality'], ['可縮放', 'scalable'], ['柔和立體陰影', 'soft 3D shadows']] }
      ]
    },
    {
      id: 'terms', icon: '🧩', zh: '四、風格控制語言', en: '4 · Style Control Terms',
      dzh: '直接影響 Sora／Gemini 生成品質的英文關鍵詞。', den: 'English keywords that directly steer Sora / Gemini.',
      fields: [
        { p: 'style_control_terms', type: 'tags', wide: true, zh: '風格控制詞', en: 'Style control terms',
          opts: [{ v: 'vector logo', zh: '向量標誌', en: 'vector logo' }, { v: 'flat design', zh: '扁平化設計', en: 'flat design' }, { v: 'minimal logo', zh: '極簡標誌', en: 'minimal logo' },
            { v: 'scalable vector style', zh: '可縮放向量風格', en: 'scalable vector style' }, { v: 'modern brand mark', zh: '現代品牌標識', en: 'modern brand mark' },
            { v: 'clean negative space', zh: '簡潔的負空間', en: 'clean negative space' }, { v: 'geometric symmetry', zh: '幾何對稱', en: 'geometric symmetry' },
            { v: 'professional branding identity', zh: '專業的品牌形象', en: 'professional branding identity' }, { v: 'crisp edges', zh: '清晰的邊緣', en: 'crisp edges' },
            { v: 'centered composition', zh: '居中構圖', en: 'centered composition' }, { v: 'high resolution', zh: '高解析度', en: 'high resolution' },
            { v: 'high resolution SVG style', zh: '高解析度 SVG 格式', en: 'high resolution SVG style' }, { v: 'soft 3D logo', zh: '柔和 3D 標誌', en: 'soft 3D logo' },
            { v: 'rounded playful shapes', zh: '圓潤活潑造型', en: 'rounded playful shapes' }] }
      ]
    },
    {
      id: 'neg', icon: '🚫', zh: '負面提示詞', en: 'Negative Prompt',
      dzh: '不希望出現在 Logo 中的元素。', den: 'Things the logo should avoid.',
      fields: [
        { p: 'negative_prompt', type: 'tags', wide: true, zh: '避免出現', en: 'Avoid',
          opts: [{ v: 'photorealistic', zh: '寫實照片感', en: 'photorealistic' }, { v: 'heavy realistic 3D render', zh: '厚重寫實 3D', en: 'heavy realistic 3D render' },
            { v: 'complex gradients', zh: '複雜漸層', en: 'complex gradients' }, { v: 'tiny details', zh: '過小細節', en: 'tiny details' }, { v: 'watermark', zh: '浮水印', en: 'watermark' },
            { v: 'mockup background', zh: '樣機背景', en: 'mockup background' }, { v: 'cluttered composition', zh: '雜亂構圖', en: 'cluttered composition' },
            { v: 'garbled or misspelled Chinese characters', zh: '錯字或亂碼中文', en: 'garbled or misspelled Chinese characters' },
            { v: 'blurry edges', zh: '模糊邊緣', en: 'blurry edges' }, { v: 'too many colors', zh: '過多顏色', en: 'too many colors' }, { v: 'clip art', zh: '廉價剪貼畫', en: 'clip art' }] }
      ]
    },
    {
      id: 'output', icon: '📦', zh: 'E. 輸出需求', en: 'E · Output Requests',
      dzh: '建議先產生 3–5 個版本，再進行「概念說明＋自評修正」。', den: 'Generate 3–5 variations, then explain and self-assess.',
      fields: [
        { p: 'output_requests.variations', type: 'number', zh: '產生版本數', en: 'Variations', min: 1, max: 10 },
        { p: 'output_requests.design_rationale.required', type: 'bool', zh: '附設計理念說明', en: 'Include design rationale' },
        { p: 'output_requests.design_rationale.length', type: 'combo', zh: '說明字數', en: 'Rationale length', opts: [['50–80字', '50–80 characters'], ['80–120字', '80–120 characters'], ['120–200字', '120–200 characters']] },
        { p: 'output_requests.design_rationale.focus', type: 'combo', wide: true, zh: '說明重點', en: 'Rationale focus',
          opts: [['符號意涵與閱讀推廣的教育連結', 'symbol meanings and their link to reading promotion'], ['符號意涵與教育連結', 'symbol meanings and educational connections'], ['色彩與品牌性格的關係', 'how colors express the brand personality'], ['這個 Logo 傳達了什麼學習價值', 'what learning value the logo conveys']] }
      ]
    },
    {
      id: 'reflect', icon: '📝', zh: '學習反思與修訂', en: 'Reflection & Revisions',
      dzh: '設計理念比「畫得漂不漂亮」更重要：紀錄概念說明、自評與修正歷程。', den: 'Ideas matter more than polish: record concept, self-review and revisions.',
      fields: [
        { p: 'learning_reflection', type: 'nullobj', wide: true, zh: '學習反思', en: 'Learning reflection',
          item: { concept: '', value_conveyed: '', clarity_check: '', self_assessment: '', next_step: '' },
          sub: [
            { k: 'concept', zh: '概念說明：這個 Logo 在表現什麼想法？', en: 'Concept: what idea does the logo express?', multi: true },
            { k: 'value_conveyed', zh: '這個 Logo 傳達了什麼「學習價值」？', en: 'What learning value does it convey?', multi: true },
            { k: 'clarity_check', zh: '若放在圖書館或課程網站，是否清楚？', en: 'Is it clear on a library or course website?', multi: true },
            { k: 'self_assessment', zh: '自評（優點與待改進）', en: 'Self-assessment', multi: true },
            { k: 'next_step', zh: '下一版修正方向', en: 'Next revision plan', multi: true }
          ] },
        { p: 'revision_notes', type: 'objlist', wide: true, zh: '修訂紀錄', en: 'Revision notes',
          item: { version: 1, date: '', note: '' },
          sub: [
            { k: 'version', zh: '版本', en: 'Version', num: true },
            { k: 'date', zh: '日期', en: 'Date', date: true },
            { k: 'note', zh: '修訂內容', en: 'Change', opts: [['調整主色', 'Adjusted primary color'], ['簡化圖形細節', 'Simplified details'], ['修正文字字形', 'Fixed lettering'], ['改為透明背景', 'Switched to transparent background']] }
          ] }
      ]
    },
    {
      id: 'prompt', icon: '✨', zh: '生成提示詞', en: 'Generated Prompts',
      dzh: 'Gemini 適合「設計理念描述＋結構條列式」；Sora 強調光影、材質、空間感與動態。', den: 'Gemini prefers structured lists; Sora favors light, material, space and motion.',
      fields: [
        { p: 'prompt', type: 'prompts', wide: true, zh: '提示詞', en: 'Prompts',
          keys: [
            { k: 'gemini_zh', zh: 'Gemini（中文）', en: 'Gemini (Chinese)' },
            { k: 'gemini_en', zh: 'Gemini（英文）', en: 'Gemini (English)' },
            { k: 'sora_en', zh: 'Sora（英文）', en: 'Sora (English)' }
          ] }
      ]
    }
  ];

  /* ---------- 空白範本（新增檔案用） ---------- */
  const BLANK = {
    meta: { schema_version: '1.0', mode: 'teacher', version: 1, created_at: '', target_model: ['Gemini'], author: null },
    brand_strategy: { brand_name: '', theme_core: '', competency_keywords: [], vision: '',
      personality: { traits: [], energy: '', locality: '' },
      target_audience: { group: '', age_range: '', tech_familiarity: '' }, core_values: [] },
    design_core: { symbols: [], emotional_atmosphere: [], style_metaphor: '' },
    visual_style: { logo_type: '', styles: [] },
    color_system: { scheme: '', saturation: '', primary: { name: '', hex: '#3FA9F5' }, secondary: [], color_emotion: '', avoid_colors: [], gradient: '', monochrome_version: false },
    typography: { include_text: true, text_content: '', font_style: '', letter_spacing: '', hidden_letterform: { enabled: false, letters: null, method: null } },
    composition: { layout: '', negative_space: false, symmetry: '', detachable_icon: false },
    technical_specs: { aspect_ratio: '1:1', background: '透明背景', dark_background_variant: false, favicon_ready: false, applications: [], quality: [] },
    style_control_terms: [],
    negative_prompt: [],
    output_requests: { variations: 3, design_rationale: { required: true, length: '80–120字', focus: '' } },
    learning_reflection: null,
    revision_notes: [],
    prompt: { gemini_zh: null, gemini_en: null, sora_en: null }
  };

  /* ---------- 範例（與 examples/sample.json 相同，離線時使用） ---------- */
  const SAMPLE = {
    meta: { schema_version: '1.0', mode: 'teacher', version: 1, created_at: '2026-12-14', target_model: ['Gemini'], author: null },
    brand_strategy: {
      brand_name: '閱讀樂讀', theme_core: '快樂閱讀', competency_keywords: ['閱讀興趣', '想像力', '自主學習'],
      vision: '讓閱讀成為高中生每天都想做的快樂小事',
      personality: { traits: ['活潑青春'], energy: '活潑', locality: '國際化' },
      target_audience: { group: '高中學生', age_range: '15–18 歲', tech_familiarity: '高' },
      core_values: ['樂趣', '探索', '成長']
    },
    design_core: {
      symbols: [
        { element: '翻開的書', meaning: '知識之門' },
        { element: '從書頁飛出的彩色紙飛機', meaning: '想像力起飛' },
        { element: '書頁弧線排成的微笑', meaning: '快樂閱讀' }
      ],
      emotional_atmosphere: ['青春', '愉快', '活力'],
      style_metaphor: '像下課鐘響後翻開一本喜歡的書那樣輕快'
    },
    visual_style: { logo_type: 'Combination Mark', styles: ['輕 3D 立體', '圓潤造型'] },
    color_system: {
      scheme: '多彩青春系', saturation: '高飽和', primary: { name: '陽光黃', hex: '#FFC83D' },
      secondary: [{ name: '天空藍', hex: '#3FA9F5' }, { name: '珊瑚橘', hex: '#FF7B54' }],
      color_emotion: '陽光黃帶出快樂與活力，天空藍代表知識與想像的開闊，珊瑚橘增添青春溫度',
      avoid_colors: [], gradient: '避免複雜漸層', monochrome_version: false
    },
    typography: { include_text: true, text_content: '閱讀樂讀', font_style: '手寫風', letter_spacing: '標準', hidden_letterform: { enabled: false, letters: null, method: null } },
    composition: { layout: '對稱中心構圖（圖示在上、文字在下）', negative_space: false, symmetry: '左右對稱', detachable_icon: false },
    technical_specs: { aspect_ratio: '1:1', background: '透明背景', dark_background_variant: false, favicon_ready: false, applications: ['簡報', '網站'], quality: ['高解析度', '乾淨邊緣', '柔和立體陰影'] },
    style_control_terms: ['modern brand mark', 'soft 3D logo', 'rounded playful shapes', 'crisp edges', 'centered composition', 'professional branding identity', 'high resolution'],
    negative_prompt: ['photorealistic', 'heavy realistic 3D render', 'complex gradients', 'tiny details', 'watermark', 'mockup background', 'cluttered composition', 'garbled or misspelled Chinese characters'],
    output_requests: { variations: 3, design_rationale: { required: true, length: '80–120字', focus: '符號意涵與閱讀推廣的教育連結' } },
    learning_reflection: null,
    revision_notes: [],
    prompt: {
      gemini_zh: '設計一款「閱讀樂讀」的 Logo。\n‧品牌定位：高中圖書館閱讀推廣，服務 15–18 歲高中學生，核心精神是「快樂閱讀」，素養關鍵詞為閱讀興趣、想像力、自主學習；性格活潑青春、國際通用。\n‧風格設定：結合標（圖示＋文字），輕 3D 立體風格，造型圓潤、柔和陰影，不要寫實。\n‧圖像元素：一本翻開的書（知識之門），書頁上方飛出幾架彩色紙飛機（想像力起飛），書頁的弧線排成一個微笑（快樂閱讀）。\n‧構圖：對稱中心構圖，圖示在上、文字在下，畫面簡潔不擁擠。\n‧色彩：繽紛多彩、高飽和；陽光黃 #FFC83D 為主色，天空藍 #3FA9F5、珊瑚橘 #FF7B54 為輔色；避免複雜漸層。\n‧字體：文字為「閱讀樂讀」四個繁體中文字，手寫風格、字距標準，使用天空藍以確保清楚易讀，字形必須正確。\n‧技術需求：高解析度、乾淨邊緣、透明背景、1:1 比例，適用於簡報與網站。\n‧請產生 3 個版本，並附 80–120 字設計理念說明，解釋符號意涵與閱讀推廣的教育連結。',
      gemini_en: 'Design a combination-mark logo for "閱讀樂讀" ("Happy Reading"), a high school library reading-promotion campaign for students aged 15–18. Core idea: reading is joyful; keywords: reading interest, imagination, self-directed learning. Personality: lively, youthful, internationally readable. Style: soft, light 3D with rounded playful shapes and gentle shadows, not photorealistic. Icon: an open book (a gateway to knowledge) with a few colorful paper airplanes flying out of its pages (imagination taking off), and the curves of the pages forming a smile (joyful reading). Centered symmetric composition, icon above and text below, clean and uncluttered. Colors: vibrant, high saturation; sunshine yellow #FFC83D primary, sky blue #3FA9F5 and coral orange #FF7B54 accents; no complex gradients. Text: exactly the four Traditional Chinese characters "閱讀樂讀" in a friendly handwritten style with standard letter spacing, colored sky blue for legibility; characters must be correct. Modern brand mark, professional branding identity, crisp edges, high resolution, transparent background, 1:1 aspect ratio, for slides and websites. Generate 3 variations with an 80–120 character design rationale. Avoid: photorealism, heavy realistic 3D render, complex gradients, tiny details, watermarks, mockup backgrounds, cluttered composition, garbled Chinese characters.',
      sora_en: null
    }
  };

  /* ---------- 中英對照字典（產生提示詞時翻譯選項值） ---------- */
  const toEn = {}, toZh = {};
  function addPair(o) {
    if (Array.isArray(o)) { toEn[o[0]] = o[1]; toZh[o[1]] = o[0]; }
    else if (o && typeof o === 'object') { toEn[o.v] = o.en; toZh[o.v] = o.zh; toEn[o.zh] = o.en; toZh[o.en] = o.zh; }
  }
  SECTIONS.forEach(s => s.fields.forEach(f => {
    (f.opts || []).forEach(addPair);
    (f.sub || []).forEach(sf => (sf.opts || []).forEach(addPair));
  }));
  PALETTE.forEach(c => { toEn[c.zh] = c.en; toZh[c.en] = c.zh; });

  /* ---------- 章節主題色（多彩視覺） ---------- */
  const SECTION_COLORS = {
    meta: '#6366F1', brand: '#E0246C', core: '#F59E0B', style: '#8B5CF6', color: '#F43F5E',
    type: '#0EA5E9', comp: '#14B8A6', tech: '#22A35A', terms: '#F97316', neg: '#EF4444',
    output: '#3B82F6', reflect: '#A855F7', prompt: '#D946EF'
  };
  SECTIONS.forEach(s => { s.color = SECTION_COLORS[s.id]; s.img = 'images/sections/' + s.id + '.svg'; });

  /* ---------- 欄位圖示 ---------- */
  const FIELD_ICONS = {
    'meta.mode': '🧑‍🏫', 'meta.target_model': '🤖', 'meta.version': '🔢', 'meta.created_at': '📅', 'meta.author': '✍️', 'meta.schema_version': '🏷️',
    'brand_strategy.brand_name': '🏷️', 'brand_strategy.theme_core': '❤️', 'brand_strategy.competency_keywords': '🔑', 'brand_strategy.vision': '🔭',
    'brand_strategy.personality.traits': '🎭', 'brand_strategy.personality.energy': '⚡', 'brand_strategy.personality.locality': '🌏',
    'brand_strategy.target_audience.group': '👥', 'brand_strategy.target_audience.age_range': '🎂', 'brand_strategy.target_audience.tech_familiarity': '💻',
    'brand_strategy.core_values': '💎', 'design_core.symbols': '🔮', 'design_core.emotional_atmosphere': '🌤️', 'design_core.style_metaphor': '💬',
    'visual_style.logo_type': '🔷', 'visual_style.styles': '🖌️', 'color_system.scheme': '🎨', 'color_system.saturation': '🌡️',
    'color_system.primary': '🟡', 'color_system.secondary': '🔵', 'color_system.color_emotion': '💗', 'color_system.avoid_colors': '⛔',
    'color_system.gradient': '🌅', 'color_system.monochrome_version': '⚫', 'typography.include_text': '🔤', 'typography.text_content': '📝',
    'typography.font_style': '🅰️', 'typography.letter_spacing': '↔️', 'typography.hidden_letterform.enabled': '🕵️',
    'typography.hidden_letterform.letters': '🔠', 'typography.hidden_letterform.method': '🧬', 'composition.layout': '📐',
    'composition.symmetry': '🦋', 'composition.negative_space': '◐', 'composition.detachable_icon': '🧩',
    'technical_specs.aspect_ratio': '🖼️', 'technical_specs.background': '🏞️', 'technical_specs.dark_background_variant': '🌙',
    'technical_specs.favicon_ready': '⭐', 'technical_specs.applications': '📱', 'technical_specs.quality': '🔍',
    'style_control_terms': '🎛️', 'negative_prompt': '🚫', 'output_requests.variations': '🎲',
    'output_requests.design_rationale.required': '📄', 'output_requests.design_rationale.length': '📏', 'output_requests.design_rationale.focus': '🎯',
    'learning_reflection': '🪞', 'revision_notes': '🕒', 'prompt': '✨'
  };
  SECTIONS.forEach(s => s.fields.forEach(f => { f.icon = FIELD_ICONS[f.p] || '•'; }));

  /* ---------- 選項圖示（依中文或英文值對應） ---------- */
  const OPT_ICONS = {};
  const addIcons = (emoji, ...keys) => keys.forEach(k => { OPT_ICONS[k] = emoji; });
  [
    ['🧑‍🏫', 'teacher'], ['🎒', 'student'], ['🔷', 'Gemini'], ['🎬', 'Sora'], ['💬', 'ChatGPT (GPT Image)'], ['⛵', 'Midjourney'], ['🔥', 'Adobe Firefly'],
    ['🌀', 'Stable Diffusion'], ['🖼️', 'Canva AI'], ['🪟', 'Copilot Designer'],
    ['📖', '閱讀興趣', 'reading interest'], ['🌈', '想像力', 'imagination'], ['🧭', '自主學習', 'self-directed learning'], ['🌱', '成長', 'growth'],
    ['💡', '創意', 'creativity'], ['📚', '學習', 'learning'], ['🔍', '探索', 'exploration'], ['🤖', '科技', 'technology'], ['🌟', '青春', 'youth'],
    ['💼', '專業', 'professionalism', 'professional'], ['🤝', '合作溝通', 'collaboration', '合作'], ['🧠', '批判思考', 'critical thinking'],
    ['🧩', '問題解決', 'problem solving'], ['🎨', '美感素養', 'aesthetic literacy'], ['💻', '數位素養', 'digital literacy'],
    ['☀️', '溫暖', 'warm'], ['🛰️', '科技感', 'tech-savvy', 'techy'], ['🖌️', '藝術感', 'artistic'], ['◽', '極簡', 'minimal'], ['🎓', '教育感', 'educational'],
    ['🎉', '活潑青春', 'lively and youthful'], ['🏛️', '穩重可靠', 'steady and reliable'], ['🚀', '創新前衛', 'innovative', '創新', 'innovation'],
    ['😊', '親切友善', 'friendly'], ['⚡', '活潑', 'lively'], ['🪨', '穩重', 'steady'], ['⚖️', '平衡', 'balanced'],
    ['🌍', '國際化', 'internationally readable'], ['🏮', '在地感', 'local character'],
    ['🛡️', '信任', 'trust'], ['🔬', '探究', 'inquiry'], ['🔮', '未來感', 'futurism', 'futuristic'], ['🎈', '樂趣', 'fun'], ['♻️', '永續', 'sustainability'], ['💞', '關懷', 'care'],
    ['📖', '翻開的書', 'an open book'], ['📕', '書本', 'a book'], ['📓', '本子', 'a notebook'], ['〰️', '線條', 'flowing lines'], ['🪽', '翅膀', 'wings'],
    ['✨', '光線', 'rays of light'], ['🪶', '羽毛', 'a feather'], ['🔌', 'AI 電路', 'AI circuit lines'], ['👁️', '抽象視覺眼睛', 'an abstract eye'],
    ['✈️', '紙飛機', 'a paper airplane'], ['🌱', '樹苗', 'a sprout'], ['💡', '燈泡', 'a light bulb'], ['⭐', '星星', 'stars'], ['🌏', '地球', 'a globe'], ['✏️', '鉛筆', 'a pencil'],
    ['🌟', '青春', 'youthful'], ['😄', '愉快', 'cheerful'], ['🔋', '活力', 'energetic'], ['🌊', '沉穩', 'calm'], ['🫧', '簡潔', 'clean'], ['🍵', '療癒', 'soothing'],
    ['◻️', '極簡風格', 'minimalist'], ['🟦', '扁平化設計', 'flat design'], ['🔺', '幾何構成', 'geometric'], ['🏙️', '現代設計', 'modern'], ['✍️', '手繪感', 'hand-drawn'],
    ['🖍️', '插畫風', 'illustrative'], ['🛸', '科技未來感', 'futuristic tech'], ['💾', '數位感', 'digital'], ['📏', '線性圖標', 'line icon style'],
    ['🧊', '輕 3D 立體', 'soft light 3D'], ['🫧', '圓潤造型', 'rounded shapes'], ['🏅', '徽章式', 'badge style'],
    ['🖥️', '簡報', 'slides'], ['🌐', '網站', 'websites'], ['🪧', '海報', 'posters'], ['📘', '教材封面', 'textbook covers'], ['📱', 'App icon', 'app icons'],
    ['👤', '社群頭像', 'social avatars'], ['💧', '簡報角落水印', 'slide watermarks'], ['🖨️', '印刷品', 'print'], ['🪪', '識別證', 'badges'],
    ['🔍', '高解析度', 'high resolution'], ['✂️', '乾淨邊緣', 'crisp clean edges'], ['📐', '向量感（vector-like）', 'vector-like'], ['🖨️', '可列印性', 'print-friendly'],
    ['🏆', '專業品牌識別等級', 'professional brand identity quality'], ['🔎', '可縮放', 'scalable'], ['🌗', '柔和立體陰影', 'soft 3D shadows'],
    ['📷', 'photorealistic'], ['🧱', 'heavy realistic 3D render'], ['🌈', 'complex gradients'], ['🔬', 'tiny details'], ['💧', 'watermark'],
    ['🖼️', 'mockup background'], ['🗑️', 'cluttered composition'], ['❌', 'garbled or misspelled Chinese characters'], ['🌫️', 'blurry edges'],
    ['🎨', 'too many colors'], ['✂️', 'clip art']
  ].forEach(([e, ...k]) => addIcons(e, ...k));

  /* ---------- 圖片選擇卡（顯示示意圖，點選即套用） ---------- */
  const PICKERS = {
    'visual_style.logo_type': [
      { v: 'Wordmark', img: 'wordmark' }, { v: 'Icon Mark', img: 'iconmark' }, { v: 'Combination Mark', img: 'combination' },
      { v: 'Abstract Mark', img: 'abstract' }, { v: 'Badge', img: 'badge' }],
    'composition.layout': [
      { v: '對稱中心構圖（圖示在上、文字在下）', en: 'centered symmetric, icon above and text below', img: 'layout-stack' },
      { v: '左圖右文水平構圖', en: 'horizontal, icon left and text right', img: 'layout-row' },
      { v: '中心構圖', en: 'centered composition', img: 'layout-center' },
      { v: '抽象符號化', en: 'abstract symbol', img: 'abstract' },
      { v: '圓形徽章構圖', en: 'circular badge', img: 'badge' },
      { v: '負形設計（negative space）', en: 'negative space design', img: 'layout-negative' }],
    'technical_specs.aspect_ratio': [
      { v: '1:1', img: 'ratio-1-1' }, { v: '16:9（橫式）', en: '16:9', img: 'ratio-16-9' }, { v: '4:3（橫式）', en: '4:3', img: 'ratio-4-3' },
      { v: '3:4（直式）', en: '3:4', img: 'ratio-3-4' }, { v: '9:16（直式）', en: '9:16', img: 'ratio-9-16' }],
    'technical_specs.background': [
      { v: '透明背景', en: 'transparent background', img: 'bg-transparent' }, { v: '白底', en: 'white background', img: 'bg-white' },
      { v: '純色背景', en: 'solid color background', img: 'bg-solid' }, { v: '深色背景', en: 'dark background', img: 'bg-dark' }],
    'color_system.scheme': [
      { v: '單色系', en: 'monochromatic', img: 'scheme-mono' }, { v: '雙色對比', en: 'two-color contrast', img: 'scheme-duo' },
      { v: '多彩青春系', en: 'vibrant multicolor', img: 'scheme-multi' }, { v: '2–3 色系', en: '2–3 color palette', img: 'scheme-trio' }]
  };

  window.LOGO_SCHEMA = { SECTIONS, PALETTE, BLANK, SAMPLE, toEn, toZh, OPT_ICONS, PICKERS };
})();
