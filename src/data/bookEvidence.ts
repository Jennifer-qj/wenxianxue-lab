export interface Leaf {
  id: string;
  title: string;
  file: string;
  width: number;
  height: number;
  alt: string;
  credit: string;
  source: string;
  extra?: { label: string; url: string };
  spots: { x: number; y: number; label: string; cue: string }[];
}

export interface EvidenceStation {
  id: string;
  topic: string;
  title: string;
  prompt: string;
  leaves: Leaf[];
  note: string;
  chapter: string;
  link: string;
  task: string;
  categories: { id: string; label: string }[];
  cards: { id: string; label: string; answer: string; why: string }[];
}

const mingAnalects = "https://commons.wikimedia.org/wiki/File:NCL-00789-0003_論語集註.pdf";

export const evidenceStations: EvidenceStation[] = [
  {
    id: "read-leaf",
    topic: "版本",
    title: "栏线整齐，就是刻本吗？",
    prompt: "先看写本的红栏，再换一张刻本。哪些特征两张图上都有？",
    leaves: [{
      id: "siku",
      title: "写本 · 文津阁《四库全书》本《旧五代史》",
      file: "siku-jiuwudaishi-leaf.jpg",
      width: 960,
      height: 1737,
      alt: "书叶上方留白，下方红栏内写有大小不一的墨字",
      credit: "《旧五代史》卷一至二，文件第 4 页。原件藏中国国家图书馆，数字资源由世界数字图书馆提供。",
      source: "https://commons.wikimedia.org/wiki/File:WDL3020-2_舊五代史卷一至二_清乾隆間寫文津閣四庫全書本.pdf",
      extra: { label: "美国国会图书馆著录", url: "https://www.loc.gov/item/2021666133/" },
      spots: [
        { x: 50, y: 10, label: "天头", cue: "从正文的上边框往上看，栏框与书叶上缘之间有一大片留白。" },
        { x: 14, y: 22, label: "红色栏框", cue: "沿墨字外侧向上看，红线把正文区域围了起来。馆藏将这部书著录为写本，整齐的红栏并不是雕版印刷的证据。" },
        { x: 39, y: 38, label: "双行小字", cue: "比一比旁边的大字：这里一栏内并排写了两行小字。大小字可以提示版面层次，具体作用还要读上下文。" },
      ],
    }, {
      id: "ming-open",
      title: "刻本 · 明翻刻《论语集注》",
      file: "analects-ncl-00789-p05.jpg",
      width: 330,
      height: 245,
      alt: "古籍摊开，两面均有框线和竖排正文，中间有一道书口阴影，右边另有扫描色标",
      credit: "《论语集注》，文件第 5 页。国家图书馆（台北）藏，索书号 108.32 00789-0003。",
      source: mingAnalects,
      spots: [
        { x: 19, y: 20, label: "黑色栏框", cue: "左面正文外同样有整齐的栏框。写本和刻本都可以有栏框；仅凭栏框是否规整，不能区分两者。" },
        { x: 42, y: 44, label: "两页之间", cue: "这条暗线位于摊开后的两页之间。不能把书脊一侧的开口线当成刻版的版心，更不能把暗线当作鱼尾。" },
        { x: 92, y: 47, label: "拍摄色标", cue: "图右的色块是数字化时放在旁边的色标，不是古书的一部分。" },
      ],
    }],
    note: "单张照片看不清折口、封面与书脊时，先记下看得见的特征；装帧方式暂不判断。鱼尾、版心和叶码的典型位置，可在页末的教学示意中查看。",
    chapter: "ch05",
    link: "读第五章：版本",
    task: "把图上看得见的现象，与还不能下的结论分开。",
    categories: [{ id: "seen", label: "这一组图上能看到" }, { id: "unknown", label: "仅凭这组图不能判断" }],
    cards: [
      { id: "rules", label: "写本图与刻本图上都能看到栏框。", answer: "seen", why: "第一张是红框，第二张是黑框；有框并不等于印刷。" },
      { id: "binding", label: "写本《旧五代史》整部书采用哪种装帧。", answer: "unknown", why: "这张图只呈现一面，没有给出足够的折口、封面和书脊信息。" },
    ],
  },
  {
    id: "catalog-record",
    topic: "目录",
    title: "书上盖了印，目录该怎么记？",
    prompt: "从一张图上，可以记下看到的特征；要让别人找到同一部书，还得查馆藏记录。",
    leaves: [{
      id: "ming-seal",
      title: "《论语集注》 · 有印记的一面",
      file: "analects-ncl-00789-p04.jpg",
      width: 330,
      height: 245,
      alt: "左侧是有朱色印记的古籍书页，右侧白页可见现代馆方水印",
      credit: "《论语集注》，文件第 4 页。国家图书馆（台北）藏。",
      source: mingAnalects,
      extra: { label: "馆藏古籍检索（用索书号）", url: "https://rbook.ncl.edu.tw/NCLSearch" },
      spots: [
        { x: 37, y: 14, label: "书叶上的朱印", cue: "左边书页右上方有一方朱色印记。本图没有清楚显示印文，不能仅凭颜色和形状就判断是谁的印。" },
        { x: 62, y: 55, label: "数字水印", cue: "跨在右半图上的浅色标识属于数字图像，不是书叶上的藏印。不要将它抄进原物的印记描述。" },
      ],
    }],
    note: "馆藏资料把这部书著录为《论语集注》，朱熹集注，明翻刻正统十二年司礼监刊本，索书号 108.32 00789-0003。“翻刻”说明与所据刊本的关系，不能把所据刊本的年代直接当成本件的印刷年代。",
    chapter: "ch07",
    link: "读第七章：目录",
    task: "为三条信息标出来源：书叶观察、馆藏著录，还是数字图层？",
    categories: [{ id: "physical", label: "书叶观察" }, { id: "record", label: "馆藏著录" }, { id: "digital", label: "数字图层" }],
    cards: [
      { id: "seal", label: "左页右上有一方红色印记。", answer: "physical", why: "可以记录印记的位置和颜色，但本图不足以辨认它的主人。" },
      { id: "shelfmark", label: "索书号是 108.32 00789-0003。", answer: "record", why: "这是馆方用来识别和查找这件藏书的号码，不是从这张书影上读出来的。" },
      { id: "watermark", label: "右半图有一枚浅色馆名水印。", answer: "digital", why: "水印标明数字图像的来源，不宜记作古籍本身的盖印。" },
    ],
  },
  {
    id: "collation-note",
    topic: "校勘",
    title: "“说”与“悦”，是在改字还是在注音？",
    prompt: "看《论语注疏》卷一的校记。找到“不亦說乎”，再分辨后面两处“悅”各在说明什么。",
    leaves: [{
      id: "ruan",
      title: "《论语注疏》卷一 · 校勘记",
      file: "analects-collation-p33.jpg",
      width: 500,
      height: 900,
      alt: "竖排校勘记，靠右的数行可见學而時習之章、不亦說乎及小字校语",
      credit: "《四部备要》本《论语注疏》卷一《校勘记》，中华书局据阮刻本排印，文件第 33 页。",
      source: "https://commons.wikimedia.org/wiki/File:四部備要_論語注疏.pdf",
      extra: { label: "校记录文（辅助辨读）", url: "https://zh.wikisource.org/zh-hant/論語注疏_(阮元校刻本)/卷一校勘記" },
      spots: [
        { x: 72, y: 33, label: "學而時習之章", cue: "先找这一列，校记用章首来标明以下几条校语讨论的是哪一章。" },
        { x: 65, y: 24, label: "不亦說乎", cue: "四个大字标出正在讨论的语句。放大后顺着同一列往下读，小字才是针对它写的校语。" },
        { x: 65, y: 36, label: "皇本與《釋文》", cue: "小字先记皇本“說作悅”，又引《釋文》“音悅”。前者说的是别本写什么字，后者说的是这个字怎么读。" },
      ],
    }],
    note: "这里展示的是《四部备要》本保存的校勘记，不是皇本的原页。看到“皇本作悅”，可以说校记这样记载；要独立证实皇本写法，还需找到相应传本或可靠的替代证据。",
    chapter: "ch06",
    link: "读第六章：校勘",
    task: "把大字条目和两条小字校语分别归类。",
    categories: [{ id: "lemma", label: "要讨论的文字" }, { id: "variant", label: "校记所载异文" }, { id: "sound", label: "注音" }],
    cards: [
      { id: "lemma", label: "「不亦說乎」", answer: "lemma", why: "它是校记提出的四个大字，告诉你这一条要讨论正文的哪一处。" },
      { id: "variant", label: "皇本「說作悅」", answer: "variant", why: "“作”在这里交代皇本用的字；这是校记所载的另一传本写法。" },
      { id: "sound", label: "《釋文》「音悅」", answer: "sound", why: "“音”在这里提示读法。这句话并没有说某个版本把正文改写成了“悅”。" },
    ],
  },
];
