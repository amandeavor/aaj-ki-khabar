import { toISTIsoString } from "@/lib/hindi";
import type {
  AdSlot,
  Article,
  ArticleBodyBlock,
  Author,
  BreakingTicker,
  CategoryOrRegion,
  LiveUpdate,
  TagItem,
  VideoReportItem,
  VisualStoryItem,
} from "@/types/cms";

function minutesAgoIST(minutes: number): string {
  const date = new Date(Date.now() - minutes * 60 * 1000);
  return toISTIsoString(date.toISOString());
}

function hoursFromNowIST(hours: number): string {
  const date = new Date(Date.now() + hours * 60 * 60 * 1000);
  return toISTIsoString(date.toISOString());
}

export const SEED_CATEGORIES: CategoryOrRegion[] = [
  {
    id: "cat-india",
    name_hi: "देश",
    slug_en: "india",
    kind: "category",
    seo_description: "भारत की प्रमुख राष्ट्रीय खबरें, नीतियां, प्रशासन और बड़े घटनाक्रम।",
    display_order: 1,
  },
  {
    id: "cat-politics",
    name_hi: "राजनीति",
    slug_en: "politics",
    kind: "category",
    seo_description: "संसद, चुनाव, राजनीतिक दल और नीतिगत फैसलों की ताज़ा खबरें।",
    display_order: 2,
  },
  {
    id: "cat-sports",
    name_hi: "खेल",
    slug_en: "sports",
    kind: "category",
    seo_description: "क्रिकेट, हॉकी, ओलंपिक और भारतीय खिलाड़ियों के ताज़ा समाचार।",
    display_order: 3,
  },
  {
    id: "cat-entertainment",
    name_hi: "मनोरंजन",
    slug_en: "entertainment",
    kind: "category",
    seo_description: "बॉलीवुड, ओटीटी, सिनेमा और कला जगत की ताज़ा खबरें।",
    display_order: 4,
  },
  {
    id: "cat-business",
    name_hi: "बिज़नेस",
    slug_en: "business",
    kind: "category",
    seo_description: "शेयर बाजार, आरबीआई, अर्थव्यवस्था, बैंकिंग और व्यक्तिगत वित्त समाचार।",
    display_order: 5,
  },
  {
    id: "cat-tech",
    name_hi: "टेक",
    slug_en: "tech",
    kind: "category",
    seo_description: "आर्टिफिशियल इंटेलिजेंस, स्मार्टफोन, यूपीआई और साइबर सुरक्षा खबरें।",
    display_order: 6,
  },
  {
    id: "cat-video",
    name_hi: "वीडियो",
    slug_en: "video",
    kind: "category",
    seo_description: "ग्राउंड रिपोर्ट, एक्सप्लेनर वीडियो और प्रमुख खबरों का वीडियो विश्लेषण।",
    display_order: 7,
  },
  {
    id: "subcat-environment",
    name_hi: "पर्यावरण एवं मौसम",
    slug_en: "environment-weather",
    kind: "category",
    parent_id: "cat-india",
    seo_description: "प्रदूषण नियंत्रण, मौसम चेतावनी और जलवायु परिवर्तन समाचार।",
    display_order: 8,
  },
  {
    id: "subcat-parliament",
    name_hi: "संसद और नीति",
    slug_en: "parliament-policy",
    kind: "category",
    parent_id: "cat-politics",
    seo_description: "संसद सत्र, विधेयक और केंद्रीय मंत्रिमंडल के फैसले।",
    display_order: 9,
  },
  {
    id: "subcat-cricket",
    name_hi: "क्रिकेट",
    slug_en: "cricket",
    kind: "category",
    parent_id: "cat-sports",
    seo_description: "टीम इंडिया, टेस्ट सीरीज, आईपीएल और अंतरराष्ट्रीय क्रिकेट समाचार।",
    display_order: 10,
  },
];

export const SEED_REGIONS: CategoryOrRegion[] = [
  {
    id: "reg-uttarakhand",
    name_hi: "उत्तराखंड",
    slug_en: "uttarakhand",
    kind: "region",
    seo_description: "देहरादून, हल्द्वानी, हरिद्वार और उत्तराखंड के सभी जिलों की खबरें।",
    display_order: 1,
  },
  {
    id: "reg-up",
    name_hi: "उत्तर प्रदेश",
    slug_en: "uttar-pradesh",
    kind: "region",
    seo_description: "लखनऊ, वाराणसी, कानपुर, नोएडा और उत्तर प्रदेश की प्रमुख खबरें।",
    display_order: 2,
  },
  {
    id: "reg-delhi",
    name_hi: "दिल्ली",
    slug_en: "delhi",
    kind: "region",
    seo_description: "नई दिल्ली, एनसीआर, मेट्रो, प्रदूषण और स्थानीय प्रशासन के समाचार।",
    display_order: 3,
  },
  {
    id: "reg-bihar",
    name_hi: "बिहार",
    slug_en: "bihar",
    kind: "region",
    seo_description: "पटना, मुजफ्फरपुर, गया और बिहार की ताज़ा स्थानीय खबरें।",
    display_order: 4,
  },
  {
    id: "reg-rajasthan",
    name_hi: "राजस्थान",
    slug_en: "rajasthan",
    kind: "region",
    seo_description: "जयपुर, जोधपुर, उदयपुर और राजस्थान के सभी जिलों के समाचार।",
    display_order: 5,
  },
  {
    id: "reg-mp",
    name_hi: "मध्य प्रदेश",
    slug_en: "madhya-pradesh",
    kind: "region",
    seo_description: "भोपाल, इंदौर, जबलपुर और मध्य प्रदेश की ताज़ा खबरें।",
    display_order: 6,
  },
];

export const SEED_AUTHORS: Author[] = [
  {
    id: "auth-amit",
    name_hi: "अमित शर्मा",
    name_en: "Amit Sharma",
    slug: "amit-sharma",
    avatar_url:
      "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=256&h=256&q=80",
    designation_hi: "वरिष्ठ संवाददाता (दिल्ली व राष्ट्रीय मामले)",
    bio_hi:
      "अमित शर्मा पिछले 12 वर्षों से राष्ट्रीय राजधानी दिल्ली, पर्यावरण नीति और शहरी बुनियादी ढांचे पर रिपोर्टिंग कर रहे हैं। वे आज की खबर के लिए ग्राउंड रिपोर्ट और नीतिगत विश्लेषण लिखते हैं।",
    email: "amit.sharma@aajkikhabar.in",
    social_links: {
      x: "https://x.com/aajkikhabar",
      linkedin: "https://linkedin.com/company/aajkikhabar",
    },
  },
  {
    id: "auth-neha",
    name_hi: "नेहा वर्मा",
    name_en: "Neha Verma",
    slug: "neha-verma",
    avatar_url:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=256&h=256&q=80",
    designation_hi: "ब्यूरो चीफ — राजनीति एवं संसद",
    bio_hi:
      "नेहा वर्मा संसदीय कार्यवाही, केंद्रीय नीतियों और राज्य चुनावों की गहन कवरेज करती हैं। डेटा पत्रकारिता और तथ्य-जांच में उनकी विशेष रुचि है।",
    email: "neha.verma@aajkikhabar.in",
    social_links: {
      x: "https://x.com/aajkikhabar",
      facebook: "https://facebook.com/aajkikhabar",
    },
  },
  {
    id: "auth-rajesh",
    name_hi: "राजेश जोशी",
    name_en: "Rajesh Joshi",
    slug: "rajesh-joshi",
    avatar_url:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=256&h=256&q=80",
    designation_hi: "क्षेत्रीय संपादक — उत्तर भारत व हिमालयी राज्य",
    bio_hi:
      "राजेश जोशी उत्तराखंड, उत्तर प्रदेश, बिहार और मध्य प्रदेश की क्षेत्रीय खबरों, आपदा प्रबंधन और ग्रामीण विकास योजनाओं पर केंद्रित रिपोर्टिंग करते हैं।",
    email: "rajesh.joshi@aajkikhabar.in",
    social_links: {
      x: "https://x.com/aajkikhabar",
    },
  },
  {
    id: "auth-priya",
    name_hi: "प्रिया सिंह",
    name_en: "Priya Singh",
    slug: "priya-singh",
    avatar_url:
      "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=256&h=256&q=80",
    designation_hi: "बिज़नेस, खेल एवं टेक्नोलॉजी संपादक",
    bio_hi:
      "प्रिया सिंह भारतीय अर्थव्यवस्था, आरबीआई की मौद्रिक नीति, डिजिटल भुगतान (यूपीआई) और भारतीय खेल जगत से जुड़े प्रमुख विश्लेषण लिखती हैं।",
    email: "priya.singh@aajkikhabar.in",
    social_links: {
      linkedin: "https://linkedin.com/company/aajkikhabar",
    },
  },
];

const TAGS: Record<string, TagItem> = {
  pollution: { id: "tag-1", name_hi: "वायु प्रदूषण", slug_en: "air-pollution" },
  delhiNcr: { id: "tag-2", name_hi: "दिल्ली एनसीआर", slug_en: "delhi-ncr" },
  weather: { id: "tag-3", name_hi: "मौसम अलर्ट", slug_en: "weather-alert" },
  economy: { id: "tag-4", name_hi: "भारतीय अर्थव्यवस्था", slug_en: "indian-economy" },
  cricket: { id: "tag-5", name_hi: "टीम इंडिया", slug_en: "team-india" },
  ai: { id: "tag-6", name_hi: "एआई व टेक", slug_en: "ai-tech" },
  parliament: { id: "tag-7", name_hi: "संसद सत्र", slug_en: "parliament-session" },
  infra: { id: "tag-8", name_hi: "बुनियादी ढांचा", slug_en: "infrastructure" },
};

function makeParagraph(key: string, text: string): ArticleBodyBlock {
  return {
    _type: "block",
    _key: key,
    style: "normal",
    children: [{ _type: "span", _key: `${key}-s1`, text }],
  };
}

function makeHeading(key: string, style: "h2" | "h3", text: string): ArticleBodyBlock {
  return {
    _type: "block",
    _key: key,
    style,
    children: [{ _type: "span", _key: `${key}-s1`, text }],
  };
}

function makeQuote(key: string, text: string): ArticleBodyBlock {
  return {
    _type: "block",
    _key: key,
    style: "blockquote",
    children: [{ _type: "span", _key: `${key}-s1`, text }],
  };
}

function makeImage(
  key: string,
  asset_url: string,
  alt_text_hi: string,
  caption_hi: string,
  credit: string
): ArticleBodyBlock {
  return {
    _type: "image",
    _key: key,
    asset_url,
    alt_text_hi,
    caption_hi,
    credit,
  };
}

const catMap = Object.fromEntries(SEED_CATEGORIES.map((c) => [c.slug_en, c]));
const regMap = Object.fromEntries(SEED_REGIONS.map((r) => [r.slug_en, r]));
const authMap = Object.fromEntries(SEED_AUTHORS.map((a) => [a.slug, a]));

const LIVE_UPDATES_LEAD: LiveUpdate[] = [
  {
    id: "lu-1",
    article_id: "art-1",
    timestamp_ist: minutesAgoIST(8),
    headline_hi: "केंद्रीय प्रदूषण नियंत्रण बोर्ड ने एनसीआर में विशेष निगरानी दल तैनात किए",
    body: [
      makeParagraph(
        "lu1-p1",
        "दिल्ली-एनसीआर के प्रमुख औद्योगिक क्षेत्रों और निर्माण स्थलों पर धूल नियंत्रण नियमों के पालन की जांच के लिए 40 विशेष निरीक्षण टीमें मैदान में उतारी गई हैं।"
      ),
    ],
    is_pinned: true,
  },
  {
    id: "lu-2",
    article_id: "art-1",
    timestamp_ist: minutesAgoIST(22),
    headline_hi: "कक्षा 1 से 5 तक के स्कूलों में हाइब्रिड मोड में पढ़ाई के निर्देश जारी",
    body: [
      makeParagraph(
        "lu2-p1",
        "शिक्षा निदेशालय के ताज़ा परिपत्र के अनुसार प्राथमिक कक्षाओं के छात्रों को ऑनलाइन विकल्प उपलब्ध कराया जाएगा और बाहरी खेल गतिविधियां अगले आदेश तक स्थगित रहेंगी।"
      ),
    ],
    is_pinned: true,
  },
  {
    id: "lu-3",
    article_id: "art-1",
    timestamp_ist: minutesAgoIST(47),
    headline_hi: "मेट्रो फेरे बढ़ाए गए, यात्रियों से सार्वजनिक परिवहन अपनाने की अपील",
    body: [
      makeParagraph(
        "lu3-p1",
        "दिल्ली मेट्रो रेल कॉर्पोरेशन ने व्यस्त समय में अतिरिक्त 40 फेरे चलाने की घोषणा की है ताकि निजी वाहनों का दबाव कम किया जा सके।"
      ),
    ],
    is_pinned: false,
  },
  {
    id: "lu-4",
    article_id: "art-1",
    timestamp_ist: minutesAgoIST(85),
    headline_hi: "आनंद विहार और जहांगीरपुरी में AQI 420 के पार दर्ज",
    body: [
      makeParagraph(
        "lu4-p1",
        "सुबह के समय हवा की गति कम रहने से कई निगरानी केंद्रों पर हवा की गुणवत्ता गंभीर श्रेणी में दर्ज की गई।"
      ),
    ],
    is_pinned: false,
  },
];

const ARTICLE_PHOTO_BY_ID: Record<string, string> = {
  "art-1": "https://images.unsplash.com/photo-1705927122615-02dcef3b1465?auto=format&fit=crop&w=1200&h=675&q=80",
  "art-2": "https://images.unsplash.com/photo-1742281411665-81e3f7e16eb2?auto=format&fit=crop&w=1200&h=675&q=80",
  "art-3": "https://images.unsplash.com/photo-1760872646289-5da7cb893dd4?auto=format&fit=crop&w=1200&h=675&q=80",
  "art-4": "https://images.unsplash.com/photo-1565371768838-2479eb537a78?auto=format&fit=crop&w=1200&h=675&q=80",
  "art-5": "https://images.unsplash.com/photo-1759733841123-b8e1d75ee45c?auto=format&fit=crop&w=1200&h=675&q=80",
  "art-6": "https://images.unsplash.com/photo-1709120395858-92f1c7c577f5?auto=format&fit=crop&w=1200&h=675&q=80",
  "art-7": "https://images.unsplash.com/photo-1580442374555-3def8fb41738?auto=format&fit=crop&w=1200&h=675&q=80",
  "art-8": "https://images.unsplash.com/photo-1762006221494-9b860b54d745?auto=format&fit=crop&w=1200&h=675&q=80",
  "art-9": "https://images.unsplash.com/photo-1651999397372-cbe025d5ad9b?auto=format&fit=crop&w=1200&h=675&q=80",
  "art-10": "https://images.unsplash.com/photo-1632276536839-84cad7fd03b0?auto=format&fit=crop&w=1200&h=675&q=80",
  "art-11": "https://images.unsplash.com/photo-1612544409025-e1f6a56c1152?auto=format&fit=crop&w=1200&h=675&q=80",
  "art-12": "https://images.unsplash.com/photo-1624269305548-1527ef905ff6?auto=format&fit=crop&w=1200&h=675&q=80",
  "art-13": "https://images.unsplash.com/photo-1750752043345-14a3c4f7d866?auto=format&fit=crop&w=1200&h=675&q=80",
  "art-14": "https://images.unsplash.com/photo-1591586116988-62fe65164f8d?auto=format&fit=crop&w=1200&h=675&q=80",
  "art-15": "https://images.unsplash.com/photo-1601622256416-d7f757f99eb2?auto=format&fit=crop&w=1200&h=675&q=80",
  "art-16": "https://images.unsplash.com/photo-1762513907666-29901bf5899a?auto=format&fit=crop&w=1200&h=675&q=80",
  "art-17": "https://images.unsplash.com/photo-1683971336619-d445cbec0276?auto=format&fit=crop&w=1200&h=675&q=80",
  "art-18": "https://images.unsplash.com/photo-1773529418463-c53ba5925886?auto=format&fit=crop&w=1200&h=675&q=80",
  "art-19": "https://images.unsplash.com/photo-1760816417642-6a43a279fb4c?auto=format&fit=crop&w=1200&h=675&q=80",
  "art-20": "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1200&h=675&q=80",
  "art-21": "https://images.unsplash.com/photo-1761856900970-035cb12fa374?auto=format&fit=crop&w=1200&h=675&q=80",
  "art-22": "https://images.unsplash.com/photo-1762764214015-d5c22646465b?auto=format&fit=crop&w=1200&h=675&q=80",
  "art-23": "https://images.unsplash.com/photo-1567306295427-94503f8300d7?auto=format&fit=crop&w=1200&h=675&q=80",
  "art-24": "https://images.unsplash.com/photo-1721592873149-9823d9dc6b40?auto=format&fit=crop&w=1200&h=675&q=80",
  "art-25": "https://images.unsplash.com/photo-1706961121783-4ae6c933983a?auto=format&fit=crop&w=1200&h=675&q=80",
  "art-26": "https://images.unsplash.com/photo-1758691462743-f9fc9e430d39?auto=format&fit=crop&w=1200&h=675&q=80",
  "art-27": "https://images.unsplash.com/photo-1695956353120-54ce5e91632b?auto=format&fit=crop&w=1200&h=675&q=80",
  "art-28": "https://images.unsplash.com/photo-1786913507786-f0d6bf11b2ed?auto=format&fit=crop&w=1200&h=675&q=80",
  "art-29": "https://images.unsplash.com/photo-1576731753569-3e93a228048c?auto=format&fit=crop&w=1200&h=675&q=80",
  "art-30": "https://images.unsplash.com/photo-1766590596032-e2bbb51d1947?auto=format&fit=crop&w=1200&h=675&q=80",
  "art-31": "https://images.unsplash.com/photo-1734159319354-b9ead78dd441?auto=format&fit=crop&w=1200&h=675&q=80",
  "art-32": "https://images.unsplash.com/photo-1708312604109-16c0be9326cd?auto=format&fit=crop&w=1200&h=675&q=80",
  "art-33": "https://images.unsplash.com/photo-1728532483490-708f6562b738?auto=format&fit=crop&w=1200&h=675&q=80",
  "art-34": "https://images.unsplash.com/photo-1792317751944-3c2826fee9c3?auto=format&fit=crop&w=1200&h=675&q=80",
  "art-35": "https://images.unsplash.com/photo-1748002388689-c62b45d5c28b?auto=format&fit=crop&w=1200&h=675&q=80",
};

const ARTICLE_INLINE_PHOTO_BY_ID: Record<string, string> = {
  "art-2": "https://images.unsplash.com/photo-1684436249636-c745f65f31eb?auto=format&fit=crop&w=960&h=540&q=80",
  "art-3": "https://images.unsplash.com/photo-1760872646618-13594fc00567?auto=format&fit=crop&w=960&h=540&q=80",
  "art-4": "https://images.unsplash.com/photo-1599050751795-6cdaafbc2319?auto=format&fit=crop&w=960&h=540&q=80",
  "art-5": "https://images.unsplash.com/photo-1663832886113-3d55ed62d1ca?auto=format&fit=crop&w=960&h=540&q=80",
  "art-6": "https://images.unsplash.com/photo-1557562645-4eee56b29bc1?auto=format&fit=crop&w=960&h=540&q=80",
  "art-7": "https://images.unsplash.com/photo-1637995735729-c43250f1ef47?auto=format&fit=crop&w=960&h=540&q=80",
  "art-8": "https://images.unsplash.com/photo-1766056586808-987b0ab63cdd?auto=format&fit=crop&w=960&h=540&q=80",
  "art-9": "https://images.unsplash.com/photo-1634105584054-2b4fec0ac56a?auto=format&fit=crop&w=960&h=540&q=80",
  "art-10": "https://images.unsplash.com/photo-1708864141190-8a0d14610f80?auto=format&fit=crop&w=960&h=540&q=80",
  "art-11": "https://images.unsplash.com/photo-1490810194309-344b3661ba39?auto=format&fit=crop&w=960&h=540&q=80",
  "art-12": "https://images.unsplash.com/photo-1623039405147-547794f92e9e?auto=format&fit=crop&w=960&h=540&q=80",
  "art-13": "https://images.unsplash.com/photo-1782754652216-e14dd451dc91?auto=format&fit=crop&w=960&h=540&q=80",
  "art-14": "https://images.unsplash.com/photo-1579113800032-c38bd7635818?auto=format&fit=crop&w=960&h=540&q=80",
  "art-15": "https://images.unsplash.com/photo-1732510291351-43c68b3ca022?auto=format&fit=crop&w=960&h=540&q=80",
  "art-16": "https://images.unsplash.com/photo-1699630923504-9a24dbaab37c?auto=format&fit=crop&w=960&h=540&q=80",
  "art-17": "https://images.unsplash.com/photo-1648285522744-2f34faba5d73?auto=format&fit=crop&w=960&h=540&q=80",
  "art-18": "https://images.unsplash.com/photo-1791498058644-663a369b7b7e?auto=format&fit=crop&w=960&h=540&q=80",
  "art-19": "https://images.unsplash.com/photo-1793046478444-54f34821e17a?auto=format&fit=crop&w=960&h=540&q=80",
  "art-20": "https://images.unsplash.com/photo-1701709304274-bd9e5402d979?auto=format&fit=crop&w=960&h=540&q=80",
  "art-21": "https://images.unsplash.com/photo-1776549821469-e8aab812dba0?auto=format&fit=crop&w=960&h=540&q=80",
  "art-22": "https://images.unsplash.com/photo-1759607236409-1df137ecb3b6?auto=format&fit=crop&w=960&h=540&q=80",
  "art-23": "https://images.unsplash.com/photo-1488459716781-31db52582fe9?auto=format&fit=crop&w=960&h=540&q=80",
  "art-24": "https://images.unsplash.com/photo-1728327029757-b4947bcd8ec7?auto=format&fit=crop&w=960&h=540&q=80",
  "art-25": "https://images.unsplash.com/photo-1650530777057-3a7dbc24bf6c?auto=format&fit=crop&w=960&h=540&q=80",
  "art-26": "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=960&h=540&q=80",
  "art-27": "https://images.unsplash.com/photo-1589901164570-f9de6556e1c1?auto=format&fit=crop&w=960&h=540&q=80",
  "art-28": "https://images.unsplash.com/photo-1673208769691-e74104d853fd?auto=format&fit=crop&w=960&h=540&q=80",
  "art-29": "https://images.unsplash.com/photo-1532888277436-2286814f0ee1?auto=format&fit=crop&w=960&h=540&q=80",
  "art-30": "https://images.unsplash.com/photo-1767945335419-901f7d4c3b8e?auto=format&fit=crop&w=960&h=540&q=80",
  "art-31": "https://images.unsplash.com/photo-1774523195578-121a2d1da490?auto=format&fit=crop&w=960&h=540&q=80",
  "art-32": "https://images.unsplash.com/photo-1775720724581-6e6ba7eb395f?auto=format&fit=crop&w=960&h=540&q=80",
  "art-33": "https://images.unsplash.com/photo-1474546652694-a33dd8161d66?auto=format&fit=crop&w=960&h=540&q=80",
  "art-34": "https://images.unsplash.com/photo-1780342286779-1032160016be?auto=format&fit=crop&w=960&h=540&q=80",
  "art-35": "https://images.unsplash.com/photo-1748349221526-33b51820b21e?auto=format&fit=crop&w=960&h=540&q=80",
};

function createArticle(params: {
  id: string;
  title_hi: string;
  summary_hi: string;
  highlights_hi: string[];
  slug_en: string;
  categorySlug: string;
  subcategorySlug?: string;
  regionSlug?: string;
  authorSlug: string;
  minutesAgo: number;
  updatedMinutesAgo?: number;
  tags: TagItem[];
  is_breaking?: boolean;
  is_live_blog?: boolean;
  is_opinion?: boolean;
  trending_rank?: number;
  caption_hi: string;
  credit: string;
  extraBody?: ArticleBodyBlock[];
  live_updates?: LiveUpdate[];
}): Article {
  const category = catMap[params.categorySlug] ?? SEED_CATEGORIES[0];
  const subcategory = params.subcategorySlug ? catMap[params.subcategorySlug] ?? null : null;
  const region = params.regionSlug ? regMap[params.regionSlug] ?? null : null;
  const author = authMap[params.authorSlug] ?? SEED_AUTHORS[0];
  const publishedAt = minutesAgoIST(params.minutesAgo);
  const updatedAt = minutesAgoIST(params.updatedMinutesAgo ?? Math.max(2, params.minutesAgo - 5));

  const inlinePhotoUrl = ARTICLE_INLINE_PHOTO_BY_ID[params.id];

  const defaultBody: ArticleBodyBlock[] = params.extraBody ?? [
    makeParagraph(
      `${params.id}-b1`,
      `${params.summary_hi} संबंधित विभागों और विशेषज्ञों के अनुसार आगामी दिनों में इस निर्णय का सीधा प्रभाव आम नागरिकों, स्थानीय प्रशासन और क्षेत्रीय व्यवस्था पर दिखाई देगा।`
    ),
    makeHeading(`${params.id}-h1`, "h2", "प्रशासनिक तैयारी और ज़मीनी असर"),
    ...(inlinePhotoUrl
      ? [
          makeImage(
            `${params.id}-img1`,
            inlinePhotoUrl,
            `${params.title_hi} — संबंधित दृश्य`,
            params.caption_hi,
            params.credit
          ),
        ]
      : []),
    makeParagraph(
      `${params.id}-b2`,
      "अधिकारियों ने स्पष्ट किया है कि सभी प्रमुख केंद्रों पर निगरानी बढ़ा दी गई है और हेल्पलाइन के माध्यम से नागरिकों को त्वरित सहायता उपलब्ध कराई जा रही है। मैदानी स्तर पर टीमें लगातार स्थिति का आकलन कर रही हैं।"
    ),
    {
      _type: "inlineAd",
      _key: `${params.id}-ad1`,
      slot_key: "article_inline_1",
    },
    makeQuote(
      `${params.id}-q1`,
      "पारदर्शी सूचना, समयबद्ध कार्रवाई और नागरिकों की सुरक्षा हमारी सर्वोच्च प्राथमिकता है।"
    ),
    makeHeading(`${params.id}-h2`, "h3", "आगे क्या कदम उठाए जाएंगे"),
    makeParagraph(
      `${params.id}-b3`,
      "समीक्षा बैठक के बाद अगले सप्ताह विस्तृत दिशानिर्देश जारी किए जाएंगे। विशेषज्ञों का मानना है कि डिजिटल निगरानी और समय पर जन-जागरूकता से दीर्घकालिक सुधार संभव होगा।"
    ),
  ];

  return {
    id: params.id,
    title_hi: params.title_hi,
    summary_hi: params.summary_hi,
    highlights_hi: params.highlights_hi,
    slug_en: params.slug_en,
    body: defaultBody,
    featured_image: {
      asset_url: ARTICLE_PHOTO_BY_ID[params.id] ?? "/images/news-placeholder.svg",
      alt_text_hi: params.title_hi,
      caption_hi: params.caption_hi,
      credit: params.credit,
      width: 1200,
      height: 675,
    },
    category_id: category.id,
    subcategory_id: subcategory?.id ?? null,
    region_id: region?.id ?? null,
    category,
    subcategory,
    region,
    tags: params.tags,
    author_id: author.id,
    author,
    status: "published",
    is_breaking: Boolean(params.is_breaking),
    is_live_blog: Boolean(params.is_live_blog),
    is_opinion: Boolean(params.is_opinion),
    trending_rank: params.trending_rank,
    published_at: publishedAt,
    updated_at: updatedAt,
    seo_title: params.title_hi.slice(0, 60),
    seo_description: params.summary_hi.slice(0, 160),
    canonical_url: `https://www.aajkikhabar.in/${category.slug_en}/${params.slug_en}`,
    live_updates: params.live_updates,
  };
}

export const SEED_ARTICLES: Article[] = [
  createArticle({
    id: "art-1",
    title_hi: "दिल्ली वायु प्रदूषण: GRAP-4 लागू, प्राथमिक स्कूल हाइब्रिड मोड में चलेंगे",
    summary_hi:
      "राजधानी दिल्ली और एनसीआर में वायु गुणवत्ता गंभीर श्रेणी में पहुंचने के बाद वायु गुणवत्ता प्रबंधन आयोग ने GRAP-4 की पाबंदियां तत्काल प्रभाव से लागू कर दी हैं।",
    highlights_hi: [
      "दिल्ली-एनसीआर में गैर-जरूरी डीजल ट्रकों के प्रवेश पर सख्त रोक लगाई गई",
      "कक्षा 1 से 5 तक के विद्यालयों को ऑनलाइन व हाइब्रिड कक्षाओं के निर्देश",
      "सरकारी व निजी कार्यालयों को 50 प्रतिशत वर्क फ्रॉम होम विकल्प की सलाह",
      "निर्माण व ध्वस्तीकरण कार्यों की चौबीसों घंटे ड्रोन निगरानी शुरू",
    ],
    slug_en: "delhi-pollution-grap-4-primary-schools-hybrid",
    categorySlug: "india",
    subcategorySlug: "environment-weather",
    regionSlug: "delhi",
    authorSlug: "amit-sharma",
    minutesAgo: 15,
    updatedMinutesAgo: 6,
    tags: [TAGS.pollution, TAGS.delhiNcr],
    is_breaking: true,
    is_live_blog: true,
    trending_rank: 1,
    caption_hi: "दिल्ली के इंडिया गेट क्षेत्र में सुबह के समय छाई धुंध और यातायात की स्थिति।",
    credit: "फोटो: अमित शर्मा / आज की खबर",
    live_updates: LIVE_UPDATES_LEAD,
    extraBody: [
      makeParagraph(
        "a1-p1",
        "राजधानी दिल्ली और आसपास के एनसीआर शहरों में हवा की गुणवत्ता लगातार तीसरे दिन गंभीर स्तर पर बने रहने के बाद वायु गुणवत्ता प्रबंधन आयोग (CAQM) ने ग्रेडेड रिस्पॉन्स एक्शन प्लान का चौथा चरण (GRAP-4) लागू कर दिया है।"
      ),
      makeHeading("a1-h1", "h2", "किन सेवाओं पर लागू होंगी नई पाबंदियां"),
      makeImage(
        "a1-img1",
        "https://images.unsplash.com/photo-1791365929485-0c4540e4ba0e?auto=format&fit=crop&w=960&h=540&q=80",
        "दिल्ली-एनसीआर के प्रमुख मार्गों पर धुंध के बीच यातायात",
        "दिल्ली-एनसीआर के प्रमुख मार्गों पर धुंध के बीच धीमी गति से चलता यातायात।",
        "फोटो: अमित शर्मा / आज की खबर"
      ),
      makeParagraph(
        "a1-b2",
        "आदेश के तहत आवश्यक वस्तुओं और स्वच्छ ईंधन (CNG/इलेक्ट्रिक) वाले वाहनों को छोड़कर अन्य भारी मालवाहक ट्रकों के दिल्ली में प्रवेश पर रोक रहेगी। राजमार्गों, फ्लाईओवर और पाइपलाइन परियोजनाओं सहित सभी बड़े निर्माण कार्यों को अस्थायी रूप से रोका गया है।"
      ),
      {
        _type: "readAlso",
        _key: "a1-ra1",
        label_hi: "यह भी पढ़ें",
        article: {
          id: "art-2",
          title_hi: "देहरादून और पहाड़ी जिलों में शीतलहर का ऑरेंज अलर्ट, पाला गिरने की चेतावनी",
          slug_en: "dehradun-weather-alert-cold-wave-uttarakhand",
          category_slug: "india",
        },
      },
      {
        _type: "inlineAd",
        _key: "a1-ad1",
        slot_key: "article_inline_1",
      },
      makeImage(
        "a1-img2",
        "https://images.unsplash.com/photo-1719159381962-4170890ada4e?auto=format&fit=crop&w=960&h=540&q=80",
        "दिल्ली में हाइब्रिड मोड कक्षाओं के चलते खाली पड़ा स्कूल कक्ष",
        "प्राथमिक विद्यालयों को ऑनलाइन व हाइब्रिड कक्षाओं के निर्देश के बाद स्कूल कक्षों में बदली व्यवस्था।",
        "फोटो: शिक्षा डेस्क / आज की खबर"
      ),
      {
        _type: "factCheck",
        _key: "a1-fc1",
        verdict_hi: "तथ्य जांच: आंशिक सत्य",
        claim_hi: "सोशल मीडिया पर दावा किया जा रहा है कि दिल्ली मेट्रो का संचालन शाम 6 बजे के बाद बंद रहेगा।",
        truth_hi: "DMRC ने स्पष्ट किया है कि मेट्रो सेवाएं सामान्य समय के अनुसार चलती रहेंगी और अतिरिक्त फेरे भी बढ़ाए गए हैं।",
      },
      makeQuote(
        "a1-q1",
        "वायु गुणवत्ता में सुधार आने तक सभी एजेंसियां संयुक्त नियंत्रण कक्ष से चौबीसों घंटे निगरानी जारी रखेंगी।"
      ),
      makeHeading("a1-h2", "h3", "स्वास्थ्य विशेषज्ञों की सलाह और लाइव अपडेट"),
      makeParagraph(
        "a1-b3",
        "चिकित्सकों ने बुजुर्गों, बच्चों और सांस के रोगियों को सुबह की सैर से बचने तथा बाहर निकलते समय N-95 मास्क का उपयोग करने की सलाह दी है।"
      ),
      {
        _type: "socialEmbed",
        _key: "a1-emb1",
        platform: "youtube",
        url: "https://www.youtube.com/@DDnews",
        title_hi: "दिल्ली GRAP-4 पाबंदियों पर DD News की विशेष ग्राउंड रिपोर्ट देखें",
      },
    ],
  }),
  createArticle({
    id: "art-2",
    title_hi: "देहरादून और पहाड़ी जिलों में शीतलहर का ऑरेंज अलर्ट, पाला गिरने की चेतावनी",
    summary_hi:
      "उत्तराखंड मौसम विज्ञान केंद्र ने अगले 48 घंटों में चमोली, उत्तरकाशी, रुद्रप्रयाग और देहरादून के ऊंचाई वाले इलाकों में तापमान में भारी गिरावट की चेतावनी दी है।",
    highlights_hi: [
      "देहरादून में न्यूनतम तापमान सामान्य से 4 डिग्री नीचे दर्ज किया गया",
      "बदरीनाथ और केदारनाथ मार्गों पर सुबह के समय पाला जमने से फिसलन",
      "जिला प्रशासन ने प्रमुख चौराहों पर अलाव और रैन बसेरों की व्यवस्था बढ़ाई",
    ],
    slug_en: "dehradun-weather-alert-cold-wave-uttarakhand",
    categorySlug: "india",
    subcategorySlug: "environment-weather",
    regionSlug: "uttarakhand",
    authorSlug: "rajesh-joshi",
    minutesAgo: 32,
    tags: [TAGS.weather],
    trending_rank: 2,
    caption_hi: "उत्तराखंड के पर्वतीय मार्गों पर सुबह के कोहरे और ठंड का दृश्य।",
    credit: "फोटो: राजेश जोशी / आज की खबर",
  }),
  createArticle({
    id: "art-3",
    title_hi: "संसद का शीतकालीन सत्र: डिजिटल डेटा सुरक्षा और क्षेत्रीय कनेक्टिविटी पर विधेयक पेश",
    summary_hi:
      "लोकसभा में आज डिजिटल नागरिक सेवाओं को सुगम बनाने और पूर्वोत्तर व हिमालयी राज्यों में रेल-सड़क संपर्क विस्तार के लिए दो महत्वपूर्ण प्रस्ताव रखे गए।",
    highlights_hi: [
      "डेटा सुरक्षा नियमों में स्थानीय भाषा के सहमति पत्र अनिवार्य करने का प्रस्ताव",
      "पर्वतीय राज्यों के 18 नए रेल संपर्क खंडों के लिए अतिरिक्त बजट आवंटन",
      "संसद की स्थायी समिति अगले सप्ताह हितधारकों से सुझाव लेगी",
    ],
    slug_en: "parliament-winter-session-digital-data-connectivity-bill",
    categorySlug: "politics",
    subcategorySlug: "parliament-policy",
    authorSlug: "neha-verma",
    minutesAgo: 54,
    tags: [TAGS.parliament, TAGS.infra],
    trending_rank: 3,
    caption_hi: "संसद भवन परिसर में शीतकालीन सत्र के दौरान संवाददाताओं की मौजूदगी।",
    credit: "फोटो: पीटीआई / आज की खबर",
  }),
  createArticle({
    id: "art-4",
    title_hi: "आरबीआई ने रेपो दर स्थिर रखी, यूपीआई लाइट की प्रति-ट्रांज़ैक्शन सीमा बढ़ाने का ऐलान",
    summary_hi:
      "मौद्रिक नीति समिति की बैठक के बाद आरबीआई गवर्नर ने खुदरा महंगाई पर नियंत्रण के बीच डिजिटल भुगतान को बढ़ावा देने के लिए बड़े कदमों की घोषणा की।",
    highlights_hi: [
      "रेपो रेट 6.50 प्रतिशत पर अपरिवर्तित, ईएमआई में फिलहाल कोई बदलाव नहीं",
      "यूपीआई लाइट वॉलेट की कुल सीमा और ऑफलाइन भुगतान क्षमता में विस्तार",
      "चालू वित्त वर्ष के लिए जीडीपी विकास अनुमान 7.1 प्रतिशत बरकरार",
    ],
    slug_en: "rbi-keeps-repo-rate-unchanged-upi-lite-limit-hike",
    categorySlug: "business",
    authorSlug: "priya-singh",
    minutesAgo: 78,
    tags: [TAGS.economy, TAGS.ai],
    trending_rank: 4,
    caption_hi: "मुंबई स्थित भारतीय रिजर्व बैंक मुख्यालय में मौद्रिक नीति की घोषणा।",
    credit: "फोटो: आज की खबर ब्यूरो",
  }),
  createArticle({
    id: "art-5",
    title_hi: "भारत बनाम ऑस्ट्रेलिया टेस्ट सीरीज: पर्थ में अभ्यास सत्र में भारतीय तेज़ गेंदबाजों ने बहाया पसीना",
    summary_hi:
      "आगामी टेस्ट मुकाबले से पहले टीम इंडिया ने नई उछाल वाली पिचों के अनुरूप विशेष नेट्स सत्र में लाल गेंद से सटीक लाइन-लेंथ पर ध्यान केंद्रित किया।",
    highlights_hi: [
      "मुख्य कोच की निगरानी में तीन घंटे तक चला स्लिप कैचिंग व गेंदबाजी अभ्यास",
      "युवा सलामी बल्लेबाजों ने शॉर्ट पिच गेंदों के खिलाफ विशेष ड्रिल की",
      "मैच के पहले दिन तेज़ हवाओं और उछाल का अनुमान",
    ],
    slug_en: "india-vs-australia-test-series-team-india-practice",
    categorySlug: "sports",
    subcategorySlug: "cricket",
    authorSlug: "priya-singh",
    minutesAgo: 105,
    tags: [TAGS.cricket],
    caption_hi: "अभ्यास सत्र के दौरान भारतीय खिलाड़ियों की रणनीति चर्चा।",
    credit: "फोटो: खेल डेस्क / आज की खबर",
  }),
  createArticle({
    id: "art-6",
    title_hi: "भारतीय भाषाओं के लिए नया ओपन-सोर्स एआई मॉडल लॉन्च, 22 अनुसूचित भाषाओं में करेगा काम",
    summary_hi:
      "आईआईटी शोधकर्ताओं और सार्वजनिक-निजी साझेदारी के तहत तैयार नया बहुभाषी एआई मॉडल हिंदी व क्षेत्रीय बोलियों में वॉयस-टू-टेक्स्ट सुविधा को तेज़ बनाएगा।",
    highlights_hi: [
      "सरकारी पोर्टल्स और स्वास्थ्य हेल्पलाइन में हिंदी वॉयस असिस्टेंट की तैनाती",
      "कम बैंडविड्थ वाले 4G मोबाइल उपकरणों पर भी तेज़ प्रतिक्रिया समय",
      "ग्रामीण क्षेत्रों के छात्रों के लिए मुफ्त शैक्षिक अनुवाद टूल उपलब्ध",
    ],
    slug_en: "indian-languages-open-source-ai-model-launch",
    categorySlug: "tech",
    authorSlug: "priya-singh",
    minutesAgo: 130,
    tags: [TAGS.ai],
    caption_hi: "डिजिटल इंडिया पहल के अंतर्गत एआई भाषा मॉडल का प्रदर्शन।",
    credit: "फोटो: टेक डेस्क / आज की खबर",
  }),
  createArticle({
    id: "art-7",
    title_hi: "लखनऊ और कानपुर के बीच रैपिड रेल कॉरिडोर के सर्वे को हरी झंडी, 45 मिनट में पूरा होगा सफर",
    summary_hi:
      "उत्तर प्रदेश सरकार ने राजधानी लखनऊ से औद्योगिक नगर कानपुर के बीच उच्च गति रेल संपर्क की विस्तृत परियोजना रिपोर्ट तैयार करने की मंजूरी दे दी है।",
    highlights_hi: [
      "उन्नाव सहित छह प्रमुख स्टेशनों पर मल्टी-मॉडल ट्रांजिट हब प्रस्तावित",
      "दैनिक यात्रियों और औद्योगिक इकाइयों के समय में आधे से अधिक बचत",
      "अगले तिमाही में भूमि और पर्यावरणीय आकलन प्रक्रिया शुरू होगी",
    ],
    slug_en: "lucknow-kanpur-rapid-rail-corridor-survey-approved",
    categorySlug: "india",
    regionSlug: "uttar-pradesh",
    authorSlug: "rajesh-joshi",
    minutesAgo: 165,
    tags: [TAGS.infra],
    caption_hi: "लखनऊ मेट्रो एवं प्रस्तावित रैपिड रेल कॉरिडोर का मॉडल।",
    credit: "फोटो: यूपी ब्यूरो / आज की खबर",
  }),
  createArticle({
    id: "art-8",
    title_hi: "पटना में गंगा रिवरफ्रंट विस्तार परियोजना का दूसरा चरण शुरू, पर्यटन व यातायात को मिलेगा बल",
    summary_hi:
      "बिहार सरकार ने राजधानी पटना में दीघा से कंगन घाट तक नए पैदल पथ, हरित क्षेत्र और पार्किंग सुविधाएं विकसित करने का कार्य आरंभ किया है।",
    highlights_hi: [
      "14 किलोमीटर लंबे तट पर सौर ऊर्जा चालित प्रकाश व्यवस्था लगाई जाएगी",
      "स्थानीय हस्तशिल्प और व्यंजनों के लिए अलग सांस्कृतिक क्षेत्र बनेगा",
      "शहर के उत्तरी हिस्से में यातायात जाम कम करने के लिए दो नए संपर्क मार्ग",
    ],
    slug_en: "patna-ganga-riverfront-phase-two-expansion-begins",
    categorySlug: "india",
    regionSlug: "bihar",
    authorSlug: "rajesh-joshi",
    minutesAgo: 210,
    tags: [TAGS.infra],
    caption_hi: "पटना के गंगा तट पर निर्माणाधीन रिवरफ्रंट परियोजना का दृश्य।",
    credit: "फोटो: पटना डेस्क / आज की खबर",
  }),
  createArticle({
    id: "art-9",
    title_hi: "जयपुर में सौर ऊर्जा ग्रिड आधुनिकीकरण पर बड़ा निवेश, किसानों को दिन में मिलेगी निर्बाध बिजली",
    summary_hi:
      "राजस्थान ऊर्जा विभाग ने 12 जिलों में कृषि फीडरों को सोलर माइक्रोग्रिड से जोड़ने की नई समयबद्ध योजना लागू की है।",
    highlights_hi: [
      "3.5 लाख कृषि उपभोक्ताओं को दिन के समय तीन-फेज बिजली आपूर्ति का लक्ष्य",
      "बैटरी भंडारण केंद्रों से रात के पीक लोड में स्थिरता आएगी",
      "स्थानीय युवाओं के लिए सोलर मेंटेनेंस प्रशिक्षण कार्यक्रम शुरू",
    ],
    slug_en: "jaipur-solar-grid-modernization-farmers-power-supply",
    categorySlug: "business",
    regionSlug: "rajasthan",
    authorSlug: "amit-sharma",
    minutesAgo: 260,
    tags: [TAGS.economy, TAGS.infra],
    caption_hi: "राजस्थान के सौर ऊर्जा संयंत्र में ग्रिड जांच करते इंजीनियर।",
    credit: "फोटो: जयपुर ब्यूरो / आज की खबर",
  }),
  createArticle({
    id: "art-10",
    title_hi: "भोपाल और इंदौर में इलेक्ट्रिक बस बेड़े का विस्तार, 250 नई एसी बसें सड़कों पर उतरेंगी",
    summary_hi:
      "मध्य प्रदेश नगरीय प्रशासन ने शहरी प्रदूषण कम करने और सार्वजनिक परिवहन को किफायती बनाने के लिए नए इलेक्ट्रिक रूट घोषित किए हैं।",
    highlights_hi: [
      "डिजिटल टिकटिंग और लाइव बस ट्रैकिंग ऐप से सभी रूट जोड़े जाएंगे",
      "छात्रों व वरिष्ठ नागरिकों के लिए मासिक पास पर विशेष रियायत",
      "प्रमुख बस डिपो पर फास्ट चार्जिंग स्टेशन तैयार किए गए",
    ],
    slug_en: "bhopal-indore-electric-bus-fleet-expansion-250-buses",
    categorySlug: "india",
    regionSlug: "madhya-pradesh",
    authorSlug: "rajesh-joshi",
    minutesAgo: 310,
    tags: [TAGS.infra, TAGS.pollution],
    caption_hi: "भोपाल डिपो में नई इलेक्ट्रिक बसों के परीक्षण का दृश्य।",
    credit: "फोटो: एमपी ब्यूरो / आज की खबर",
  }),
  createArticle({
    id: "art-11",
    title_hi: "हिंदी सिनेमा और क्षेत्रीय ओटीटी सामग्री के दर्शकों में 34 प्रतिशत की उछाल: नई रिपोर्ट",
    summary_hi:
      "वर्ष 2026 की मीडिया विश्लेषण रिपोर्ट के अनुसार टियर-2 और टियर-3 शहरों में हिंदी वेब सीरीज और पारिवारिक फिल्मों की मांग तेजी से बढ़ी है।",
    highlights_hi: [
      "मोबाइल पर वर्टिकल शॉर्ट ड्रामा और डॉक्यूमेंट्री देखने वालों की संख्या दोगुनी",
      "हिंदी डबिंग के साथ मूल क्षेत्रीय कहानियों को मिली बड़ी दर्शक संख्या",
      "संगीत व बैकग्राउंड स्कोर में लोक धुनों का प्रयोग बढ़ा",
    ],
    slug_en: "hindi-cinema-regional-ott-viewership-surge-report",
    categorySlug: "entertainment",
    authorSlug: "amit-sharma",
    minutesAgo: 360,
    tags: [TAGS.ai],
    caption_hi: "फिल्म व ओटीटी निर्माण स्टूडियो में संपादन कार्य।",
    credit: "फोटो: मनोरंजन डेस्क / आज की खबर",
  }),
  createArticle({
    id: "art-12",
    title_hi: "संपादकीय विश्लेषण: छोटे शहरों में तेज़ इंटरनेट के बाद बदलता हिंदी समाचार उपभोक्ता",
    summary_hi:
      "आंकड़ों के आईने में समझें कि 4G-5G विस्तार के साथ हिंदी पाठकों की अपेक्षाएं अब ब्रेकिंग से आगे तथ्यपरक एक्सप्लेनर तक कैसे पहुंची हैं।",
    highlights_hi: [
      "सुबह 7 से 9 और रात 9 से 11 के बीच स्थानीय खबरों पर सबसे अधिक पाठक समय",
      "व्हाट्सएप साझाकरण में भरोसेमंद संदर्भ और स्पष्ट स्रोतों की बढ़ती मांग",
      "सनसनीखेज शीर्षकों की तुलना में सटीक डेटा रिपोर्टिंग को अधिक प्राथमिकता",
    ],
    slug_en: "editorial-analysis-changing-hindi-news-readers-small-cities",
    categorySlug: "politics",
    authorSlug: "neha-verma",
    minutesAgo: 420,
    is_opinion: true,
    tags: [TAGS.parliament],
    caption_hi: "डिजिटल समाचार कक्ष में पाठक प्रवृत्तियों का डेटा विश्लेषण।",
    credit: "फोटो: संपादकीय डेस्क / आज की खबर",
  }),
  // Additional state & category articles so every regional tab has 4 cards & every category module has 4 cards
  createArticle({
    id: "art-13",
    title_hi: "हरिद्वार-ऋषिकेश एलिवेटेड कॉरिडोर पर यातायात परीक्षण सफल, जाम से मिलेगी बड़ी राहत",
    summary_hi:
      "उत्तराखंड लोक निर्माण विभाग ने तीर्थयात्रियों और स्थानीय यात्रियों की सुविधा के लिए नए एलिवेटेड खंड पर सुरक्षा परीक्षण पूरा कर लिया है।",
    highlights_hi: [
      "सप्ताहांत में लगने वाले जाम के समय में 40 मिनट की कमी का अनुमान",
      "ध्वनि रोधक बैरियर और रात्रि प्रकाश व्यवस्था पूरी तरह सक्रिय",
    ],
    slug_en: "haridwar-rishikesh-elevated-corridor-trial-success",
    categorySlug: "india",
    regionSlug: "uttarakhand",
    authorSlug: "rajesh-joshi",
    minutesAgo: 480,
    tags: [TAGS.infra],
    caption_hi: "हरिद्वार-ऋषिकेश मार्ग पर नवनिर्मित एलिवेटेड कॉरिडोर।",
    credit: "फोटो: उत्तराखंड ब्यूरो / आज की खबर",
  }),
  createArticle({
    id: "art-14",
    title_hi: "हल्द्वानी में आधुनिक कृषि मंडी और कोल्ड स्टोरेज क्लस्टर का लोकार्पण",
    summary_hi:
      "कुमाऊं क्षेत्र के फल व सब्जी उत्पादक किसानों को फसल भंडारण और सीधे बाजार संपर्क के लिए नई सुविधा उपलब्ध हो गई है।",
    highlights_hi: [
      "5,000 मीट्रिक टन क्षमता का सौर ऊर्जा समर्थित कोल्ड स्टोरेज तैयार",
      "ई-नाम पोर्टल से जुड़कर किसानों को मिलेगा पारदर्शी मूल्य",
    ],
    slug_en: "haldwani-modern-agri-mandi-cold-storage-cluster",
    categorySlug: "business",
    regionSlug: "uttarakhand",
    authorSlug: "rajesh-joshi",
    minutesAgo: 540,
    tags: [TAGS.economy],
    caption_hi: "हल्द्वानी मंडी परिसर में किसान एवं अधिकारी।",
    credit: "फोटो: उत्तराखंड ब्यूरो / आज की खबर",
  }),
  createArticle({
    id: "art-15",
    title_hi: "नैनीताल झील संरक्षण योजना: जल स्तर और स्वच्छता की रियल-टाइम सेंसर से निगरानी",
    summary_hi:
      "पर्यावरण विशेषज्ञों की टीम ने नैनीताल झील के प्रमुख जल स्रोतों पर स्वचालित गुणवत्ता सेंसर स्थापित किए हैं।",
    highlights_hi: [
      "झील के जल स्तर का दैनिक डेटा सार्वजनिक डैशबोर्ड पर उपलब्ध होगा",
      "प्लास्टिक कचरा रोकने के लिए स्थानीय स्वयंसेवी दल तैनात",
    ],
    slug_en: "nainital-lake-conservation-real-time-sensor-monitoring",
    categorySlug: "tech",
    regionSlug: "uttarakhand",
    authorSlug: "rajesh-joshi",
    minutesAgo: 620,
    tags: [TAGS.weather],
    caption_hi: "नैनीताल झील में जल गुणवत्ता जांच उपकरणों का दृश्य।",
    credit: "फोटो: उत्तराखंड ब्यूरो / आज की खबर",
  }),
  createArticle({
    id: "art-16",
    title_hi: "वाराणसी में काशी तमिल संगमम की तैयारियां तेज, रेलवे ने चलाई विशेष ट्रेनें",
    summary_hi:
      "दक्षिण भारत से आने वाले प्रतिनिधियों और पर्यटकों के लिए वाराणसी व प्रयागराज स्टेशन पर विशेष स्वागत व परिवहन व्यवस्था की गई है।",
    highlights_hi: [
      "नमो घाट पर सांस्कृतिक प्रदर्शनी और हस्तशिल्प स्टॉल लगाए गए",
      "विभिन्न भाषाओं में मार्गदर्शन के लिए युवा स्वयंसेवक तैनात",
    ],
    slug_en: "varanasi-kashi-tamil-sangamam-special-trains",
    categorySlug: "india",
    regionSlug: "uttar-pradesh",
    authorSlug: "neha-verma",
    minutesAgo: 680,
    tags: [TAGS.infra],
    caption_hi: "वाराणसी के नमो घाट पर सांस्कृतिक कार्यक्रम की तैयारियां।",
    credit: "फोटो: यूपी ब्यूरो / आज की खबर",
  }),
  createArticle({
    id: "art-17",
    title_hi: "नोएडा इंटरनेशनल एयरपोर्ट के पहले रनवे पर परीक्षण उड़ानें पूरी, एटीसी प्रणाली की जांच सफल",
    summary_hi:
      "गौतमबुद्ध नगर के जेवर में बन रहे हवाई अड्डे पर नेविगेशन और रडार प्रणालियों का तकनीकी मूल्यांकन निर्धारित समय पर संपन्न हुआ।",
    highlights_hi: [
      "यात्री टर्मिनल के अंतिम चरण का आंतरिक कार्य तेज़ी से जारी",
      "यमुना एक्सप्रेसवे से सीधा संपर्क मार्ग अगले महीने तैयार होगा",
    ],
    slug_en: "noida-international-airport-jewar-runway-trials-complete",
    categorySlug: "business",
    regionSlug: "uttar-pradesh",
    authorSlug: "amit-sharma",
    minutesAgo: 740,
    tags: [TAGS.infra, TAGS.economy],
    caption_hi: "जेवर हवाई अड्डे के रनवे पर तकनीकी जांच का दृश्य।",
    credit: "फोटो: एनसीआर ब्यूरो / आज की खबर",
  }),
  createArticle({
    id: "art-18",
    title_hi: "प्रयागराज में डिजिटल पुलिसिंग और यातायात प्रबंधन के लिए एआई कमांड सेंटर सक्रिय",
    summary_hi:
      "प्रमुख चौराहों और पुलों पर लगे स्मार्ट कैमरों से यातायात दबाव की पहचान कर तुरंत वैकल्पिक मार्ग सुझाए जा रहे हैं।",
    highlights_hi: [
      "एंबुलेंस और आपातकालीन वाहनों के लिए ग्रीन कॉरिडोर सुविधा",
      "नागरिक हेल्पलाइन से जुड़ा त्वरित शिकायत निवारण तंत्र",
    ],
    slug_en: "prayagraj-ai-command-center-smart-traffic-policing",
    categorySlug: "tech",
    regionSlug: "uttar-pradesh",
    authorSlug: "rajesh-joshi",
    minutesAgo: 800,
    tags: [TAGS.ai],
    caption_hi: "प्रयागराज पुलिस के एकीकृत कमांड एवं नियंत्रण केंद्र का दृश्य।",
    credit: "फोटो: यूपी ब्यूरो / आज की खबर",
  }),
  createArticle({
    id: "art-19",
    title_hi: "दिल्ली मेट्रो फेज-4: जनकपुरी पश्चिम से कृष्णा पार्क एक्सटेंशन खंड पर यात्री सेवा की समीक्षा",
    summary_hi:
      "मेट्रो सुरक्षा आयुक्त के निरीक्षण के बाद पश्चिमी दिल्ली के लाखों यात्रियों को जल्द भूमिगत विस्तार का लाभ मिलने की उम्मीद है।",
    highlights_hi: [
      "सिग्नलिंग और प्लेटफॉर्म स्क्रीन डोर की सभी जांचें पूरी",
      "सड़क मार्ग के मुकाबले 25 मिनट का सफर समय बचेगा",
    ],
    slug_en: "delhi-metro-phase-4-janakpuri-west-krishna-park-review",
    categorySlug: "india",
    regionSlug: "delhi",
    authorSlug: "amit-sharma",
    minutesAgo: 860,
    tags: [TAGS.delhiNcr, TAGS.infra],
    caption_hi: "दिल्ली मेट्रो के नए भूमिगत स्टेशन का प्लेटफॉर्म।",
    credit: "फोटो: अमित शर्मा / आज की खबर",
  }),
  createArticle({
    id: "art-20",
    title_hi: "दिल्ली विश्वविद्यालय में स्नातक पाठ्यक्रमों के लिए भारतीय ज्ञान प्रणाली और डेटा साइंस मॉड्यूल",
    summary_hi:
      "नए शैक्षणिक सत्र से छात्रों को मुख्य विषयों के साथ व्यावहारिक डेटा विश्लेषण और कोडिंग कौशल चुनने का विकल्प मिलेगा।",
    highlights_hi: [
      "उद्योग विशेषज्ञों के साथ इंटर्नशिप क्रेडिट जोड़े गए",
      "हिंदी और अंग्रेजी दोनों माध्यमों में अध्ययन सामग्री उपलब्ध होगी",
    ],
    slug_en: "delhi-university-data-science-skill-module-new-session",
    categorySlug: "tech",
    regionSlug: "delhi",
    authorSlug: "neha-verma",
    minutesAgo: 920,
    tags: [TAGS.delhiNcr, TAGS.ai],
    caption_hi: "दिल्ली विश्वविद्यालय के नॉर्थ कैंपस परिसर में छात्र।",
    credit: "फोटो: शिक्षा डेस्क / आज की खबर",
  }),
  createArticle({
    id: "art-21",
    title_hi: "एनडीएमसी क्षेत्र में स्मार्ट स्ट्रीट लाइट और वर्षा जल संचयन गड्ढों की सफाई अभियान शुरू",
    summary_hi:
      "नई दिल्ली नगरपालिका परिषद ने आगामी मानसून व सर्दी के मौसम को ध्यान में रखते हुए ऊर्जा दक्ष एलईडी लाइटों का रखरखाव तेज किया है।",
    highlights_hi: [
      "मुख्य मार्गों पर स्वचालित डिमिंग सेंसर से 22 प्रतिशत बिजली बचत",
      "सार्वजनिक उद्यानों में रीसाइक्लिंग जल से सिंचाई व्यवस्था",
    ],
    slug_en: "ndmc-smart-street-lights-water-harvesting-drive",
    categorySlug: "politics",
    regionSlug: "delhi",
    authorSlug: "amit-sharma",
    minutesAgo: 980,
    tags: [TAGS.delhiNcr],
    caption_hi: "लुटियंस दिल्ली में स्मार्ट स्ट्रीट लाइट नियंत्रण प्रणाली।",
    credit: "फोटो: दिल्ली ब्यूरो / आज की खबर",
  }),
  createArticle({
    id: "art-22",
    title_hi: "बिहार में महिला उद्यमियों के लिए ब्याज मुक्त सूक्ष्म ऋण योजना का विस्तार, 1.2 लाख आवेदन स्वीकृत",
    summary_hi:
      "राज्य उद्योग विभाग ने खाद्य प्रसंस्करण, वस्त्र और हस्तशिल्प क्षेत्र से जुड़ी महिला स्वयं सहायता समूहों के लिए नई किस्त जारी की है।",
    highlights_hi: [
      "जिला उद्योग केंद्रों पर एकल खिड़की पंजीकरण सुविधा",
      "उत्पादों की ऑनलाइन बिक्री के लिए ई-कॉमर्स प्रशिक्षण शामिल",
    ],
    slug_en: "bihar-women-entrepreneurs-micro-credit-scheme-expansion",
    categorySlug: "business",
    regionSlug: "bihar",
    authorSlug: "priya-singh",
    minutesAgo: 1050,
    tags: [TAGS.economy],
    caption_hi: "पटना में महिला उद्यमी प्रदर्शनी में स्थानीय उत्पाद।",
    credit: "फोटो: पटना डेस्क / आज की खबर",
  }),
  createArticle({
    id: "art-23",
    title_hi: "मुजफ्फरपुर और दरभंगा में मखाना व लीची प्रसंस्करण पार्क के लिए भूमि आवंटन पूरा",
    summary_hi:
      "कृषि निर्यात बढ़ाने के उद्देश्य से उत्तर बिहार में दो आधुनिक पैकेजिंग व ग्रेडिंग इकाइयों का निर्माण अगले महीने शुरू होगा।",
    highlights_hi: [
      "किसानों को सीधे निर्यातकों से जोड़ने के लिए गुणवत्ता प्रयोगशाला",
      "स्थानीय स्तर पर 4,000 नए रोजगार अवसरों का अनुमान",
    ],
    slug_en: "muzaffarpur-darbhanga-makhana-litchi-processing-park",
    categorySlug: "business",
    regionSlug: "bihar",
    authorSlug: "rajesh-joshi",
    minutesAgo: 1120,
    tags: [TAGS.economy],
    caption_hi: "उत्तर बिहार में कृषि प्रसंस्करण इकाई का प्रस्तावित मॉडल।",
    credit: "फोटो: बिहार ब्यूरो / आज की खबर",
  }),
  createArticle({
    id: "art-24",
    title_hi: "गया अंतरराष्ट्रीय हवाई अड्डे पर रात्रि लैंडिंग प्रणाली के उन्नयन कार्य को मिली मंजूरी",
    summary_hi:
      "सर्दियों में कोहरे के दौरान उड़ानों के संचालन को सुगम बनाने के लिए कैट-2 लाइटिंग व इंस्ट्रूमेंट लैंडिंग सिस्टम लगाया जा रहा है।",
    highlights_hi: [
      "बौद्ध सर्किट पर आने वाले अंतरराष्ट्रीय पर्यटकों को समयबद्ध उड़ान सुविधा",
      "टर्मिनल भवन में नए प्रतीक्षालय का विस्तार भी शामिल",
    ],
    slug_en: "gaya-international-airport-night-landing-system-upgrade",
    categorySlug: "india",
    regionSlug: "bihar",
    authorSlug: "rajesh-joshi",
    minutesAgo: 1180,
    tags: [TAGS.infra],
    caption_hi: "गया हवाई अड्डा टर्मिनल परिसर।",
    credit: "फोटो: बिहार ब्यूरो / आज की खबर",
  }),
  createArticle({
    id: "art-25",
    title_hi: "जयपुर साहित्य व संस्कृति उत्सव की तिथियों की घोषणा, 250 से अधिक लेखक लेंगे भाग",
    summary_hi:
      "आगामी जनवरी में आयोजित होने वाले उत्सव में हिंदी साहित्य, अनुवाद और डिजिटल प्रकाशन पर विशेष सत्र रखे जाएंगे।",
    highlights_hi: [
      "युवा लेखकों के लिए पुस्तक प्रकाशन कार्यशालाओं का आयोजन",
      "राजस्थान की लोक कलाओं का सायंकालीन मंचन",
    ],
    slug_en: "jaipur-literature-culture-festival-dates-announced",
    categorySlug: "entertainment",
    regionSlug: "rajasthan",
    authorSlug: "neha-verma",
    minutesAgo: 1240,
    tags: [TAGS.parliament],
    caption_hi: "जयपुर में साहित्यिक मंच सज्जा की तैयारी।",
    credit: "फोटो: जयपुर डेस्क / आज की खबर",
  }),
  createArticle({
    id: "art-26",
    title_hi: "जोधपुर एम्स में टेली-मेडिसिन नेटवर्क का विस्तार, सीमावर्ती गांवों को मिलेगा विशेषज्ञ परामर्श",
    summary_hi:
      "पश्चिमी राजस्थान के दूरदराज के प्राथमिक स्वास्थ्य केंद्रों को सीधे एम्स के विशेषज्ञ चिकित्सकों से जोड़ा गया है।",
    highlights_hi: [
      "हृदय रोग, बाल स्वास्थ्य और स्त्री रोग विशेषज्ञों की दैनिक ऑनलाइन ओपीडी",
      "ई-प्रिस्क्रिप्शन के माध्यम से निःशुल्क दवा वितरण केंद्रों पर सुविधा",
    ],
    slug_en: "jodhpur-aiims-telemedicine-network-border-villages",
    categorySlug: "tech",
    regionSlug: "rajasthan",
    authorSlug: "amit-sharma",
    minutesAgo: 1320,
    tags: [TAGS.ai],
    caption_hi: "जोधपुर एम्स में टेली-मेडिसिन परामर्श केंद्र।",
    credit: "फोटो: राजस्थान ब्यूरो / आज की खबर",
  }),
  createArticle({
    id: "art-27",
    title_hi: "उदयपुर में झीलों के संरक्षण और ईको-टूरिज्म नीति का नया मसौदा जारी",
    summary_hi:
      "पर्यावरण पर्यटन को बढ़ावा देने के लिए झील किनारे अनियंत्रित निर्माण पर रोक और स्वच्छ नौका संचालन के नियम तय किए गए हैं।",
    highlights_hi: [
      "सौर व बैटरी चालित नावों को परमिट में प्राथमिकता मिलेगी",
      "नागरिकों से 30 दिनों के भीतर ऑनलाइन सुझाव आमंत्रित",
    ],
    slug_en: "udaipur-lake-conservation-ecotourism-policy-draft",
    categorySlug: "politics",
    regionSlug: "rajasthan",
    authorSlug: "neha-verma",
    minutesAgo: 1400,
    tags: [TAGS.weather],
    caption_hi: "उदयपुर की पिछोला झील का विहंगम दृश्य।",
    credit: "फोटो: राजस्थान ब्यूरो / आज की खबर",
  }),
  createArticle({
    id: "art-28",
    title_hi: "इंदौर ने फिर पेश की स्वच्छता में मिसाल: गीले कचरे से बायो-सीएनजी उत्पादन क्षमता दोगुनी",
    summary_hi:
      "नगर निगम ने देवगुराड़िया संयंत्र की क्षमता बढ़ाकर शहर की सिटी बसों के लिए स्वच्छ ईंधन आपूर्ति सुनिश्चित की है।",
    highlights_hi: [
      "प्रतिदिन 600 टन जैविक कचरे का वैज्ञानिक प्रसंस्करण",
      "कार्बन क्रेडिट से नगर निगम को अतिरिक्त राजस्व प्राप्त हुआ",
    ],
    slug_en: "indore-bio-cng-plant-capacity-doubled-clean-city",
    categorySlug: "business",
    regionSlug: "madhya-pradesh",
    authorSlug: "priya-singh",
    minutesAgo: 1480,
    tags: [TAGS.economy, TAGS.pollution],
    caption_hi: "इंदौर स्थित बायो-सीएनजी उत्पादन संयंत्र।",
    credit: "फोटो: एमपी ब्यूरो / आज की खबर",
  }),
  createArticle({
    id: "art-29",
    title_hi: "जबलपुर और ग्वालियर में आईटी पार्क के नए टॉवर तैयार, टेक स्टार्टअप्स को मिलेगा सस्ता दफ्तर",
    summary_hi:
      "मध्य प्रदेश इलेक्ट्रॉनिक्स विकास निगम ने टियर-2 शहरों में रोजगार बढ़ाने के लिए प्लग-एंड-प्ले कार्यस्थल आवंटन शुरू किया है।",
    highlights_hi: [
      "स्थानीय इंजीनियरिंग कॉलेजों के छात्रों के लिए इनक्यूबेशन सेंटर",
      "हाई-स्पीड फाइबर कनेक्टिविटी और 24 घंटे बिजली बैकअप",
    ],
    slug_en: "jabalpur-gwalior-it-park-towers-tech-startups",
    categorySlug: "tech",
    regionSlug: "madhya-pradesh",
    authorSlug: "priya-singh",
    minutesAgo: 1560,
    tags: [TAGS.ai, TAGS.economy],
    caption_hi: "जबलपुर आईटी पार्क का नवनिर्मित परिसर।",
    credit: "फोटो: एमपी ब्यूरो / आज की खबर",
  }),
  createArticle({
    id: "art-30",
    title_hi: "उज्जैन महाकाल लोक परिसर में श्रद्धालु सुविधा विस्तार और भीड़ प्रबंधन की नई प्रणाली",
    summary_hi:
      "पर्वों के दौरान सुगम दर्शन सुनिश्चित करने के लिए क्यूआर आधारित स्लॉट बुकिंग और छायादार गलियारों का विस्तार किया गया है।",
    highlights_hi: [
      "वरिष्ठ नागरिकों व दिव्यांग श्रद्धालुओं के लिए अलग ई-कार्ट लेन",
      "परिसर में पेयजल व प्राथमिक चिकित्सा केंद्रों की संख्या बढ़ाई गई",
    ],
    slug_en: "ujjain-mahakal-lok-crowd-management-qr-booking",
    categorySlug: "politics",
    regionSlug: "madhya-pradesh",
    authorSlug: "rajesh-joshi",
    minutesAgo: 1640,
    tags: [TAGS.infra],
    caption_hi: "उज्जैन मंदिर परिसर में नया गलियारा प्रबंधन।",
    credit: "फोटो: एमपी ब्यूरो / आज की खबर",
  }),
  // Extra Sports, Politics, Business & Tech stories for full CategoryModules (1 featured + 3 compact)
  createArticle({
    id: "art-31",
    title_hi: "हॉकी इंडिया लीग: भारतीय युवा फॉरवर्ड खिलाड़ियों ने दिखाया दम, सेमीफाइनल की दौड़ हुई रोचक",
    summary_hi:
      "राउरकेला में खेले गए रोमांचक मुकाबले में अंतिम क्वार्टर के दो पेनल्टी कॉर्नर गोलों ने मैच का रुख पलट दिया।",
    highlights_hi: [
      "अंडर-21 खिलाड़ियों के शानदार प्रदर्शन से चयनकर्ताओं का उत्साह बढ़ा",
      "गोलकीपर ने लगातार तीन पेनल्टी कॉर्नर बचाए",
    ],
    slug_en: "hockey-india-league-young-forwards-semifinal-race",
    categorySlug: "sports",
    authorSlug: "priya-singh",
    minutesAgo: 1720,
    tags: [TAGS.cricket],
    caption_hi: "हॉकी मुकाबले के दौरान मैदान पर खिलाड़ियों का जोश।",
    credit: "फोटो: खेल डेस्क / आज की खबर",
  }),
  createArticle({
    id: "art-32",
    title_hi: "बैडमिंटन सुपर 500: भारतीय जोड़ी ने शीर्ष वरीयता प्राप्त खिलाड़ियों को हराकर क्वार्टर फाइनल में बनाई जगह",
    summary_hi:
      "सीधे गेम में मिली जीत के बाद भारतीय पुरुष युगल जोड़ी ने खिताब की दावेदारी मजबूत कर ली है।",
    highlights_hi: [
      "42 मिनट चले मुकाबले में नेट प्ले और स्मैश का शानदार संतुलन",
      "अगला मुकाबला कल शाम इंडोनेशियाई जोड़ी से होगा",
    ],
    slug_en: "badminton-super-500-indian-doubles-quarterfinal-win",
    categorySlug: "sports",
    authorSlug: "priya-singh",
    minutesAgo: 1800,
    tags: [TAGS.cricket],
    caption_hi: "अंतरराष्ट्रीय बैडमिंटन कोर्ट पर भारतीय जोड़ी।",
    credit: "फोटो: खेल डेस्क / आज की खबर",
  }),
  createArticle({
    id: "art-33",
    title_hi: "राष्ट्रीय एथलेटिक्स शिविर: भाला फेंक और रिले टीमों के लिए नया बायोमेकेनिक्स विश्लेषण शुरू",
    summary_hi:
      "पटियाला स्थित राष्ट्रीय खेल संस्थान में खिलाड़ियों की चोट रोकने और गति बढ़ाने के लिए हाई-स्पीड कैमरा ट्रैकिंग अपनाई गई है।",
    highlights_hi: [
      "प्रत्येक एथलीट के थ्रो कोण और रन-अप डेटा का डिजिटल विश्लेषण",
      "आगामी एशियाई खेलों के लिए 36 सदस्यीय कोर ग्रुप तैयार",
    ],
    slug_en: "national-athletics-camp-biomechanics-analysis-patiala",
    categorySlug: "sports",
    authorSlug: "amit-sharma",
    minutesAgo: 1900,
    tags: [TAGS.ai],
    caption_hi: "पटियाला खेल परिसर में एथलेटिक्स प्रशिक्षण सत्र।",
    credit: "फोटो: खेल डेस्क / आज की खबर",
  }),
  createArticle({
    id: "art-34",
    title_hi: "देश के पांच राज्यों में पंचायत डिजिटलीकरण अभियान तेज, ऑनलाइन मिलेंगी 18 नागरिक सेवाएं",
    summary_hi:
      "ग्रामीण विकास मंत्रालय की समीक्षा में बताया गया कि अब जन्म-मृत्यु प्रमाणपत्र और भूमि अभिलेख ग्राम पंचायत स्तर पर ही उपलब्ध होंगे।",
    highlights_hi: [
      "1.4 लाख पंचायत भवनों को भारतनेट हाई-स्पीड फाइबर से जोड़ा गया",
      "सामान्य सेवा केंद्र संचालकों को विशेष प्रशिक्षण",
    ],
    slug_en: "panchayat-digitization-drive-18-citizen-services-online",
    categorySlug: "politics",
    authorSlug: "neha-verma",
    minutesAgo: 2100,
    tags: [TAGS.parliament, TAGS.infra],
    caption_hi: "ग्राम पंचायत डिजिटल सेवा केंद्र में ग्रामीण नागरिक।",
    credit: "फोटो: राष्ट्रीय ब्यूरो / आज की खबर",
  }),
  // Older than 48 hours (should appear in standard archive /sitemap.xml, NOT in /news-sitemap.xml)
  createArticle({
    id: "art-35",
    title_hi: "एक्सप्लेनर: 2026 में भारतीय सेमीकंडक्टर मिशन ने कैसे बदला इलेक्ट्रॉनिक्स विनिर्माण का नक्शा",
    summary_hi:
      "गुजरात और असम में बन रही चिप असेंबली इकाइयों, निवेश नीति और तकनीकी रोजगार के अवसरों का विस्तृत विश्लेषण।",
    highlights_hi: [
      "घरेलू आपूर्ति श्रृंखला से मोबाइल व ऑटोमोबाइल उद्योग की आयात निर्भरता घटी",
      "विश्वविद्यालयों में वीएलएसआई डिजाइन पाठ्यक्रमों की शुरुआत",
    ],
    slug_en: "explainer-india-semiconductor-mission-2026-manufacturing",
    categorySlug: "business",
    authorSlug: "priya-singh",
    minutesAgo: 3200, // ~53 hours ago (excluded from 48h news sitemap)
    is_opinion: true,
    tags: [TAGS.economy, TAGS.ai],
    caption_hi: "सेमीकंडक्टर क्लीनरूम परीक्षण इकाई का प्रतीकात्मक दृश्य।",
    credit: "फोटो: बिज़नेस डेस्क / आज की खबर",
  }),
];

export const SEED_BREAKING_TICKER: BreakingTicker = {
  id: "bt-1",
  text_hi:
    "ब्रेकिंग न्यूज़: दिल्ली-एनसीआर में GRAP-4 लागू, प्राथमिक स्कूल हाइब्रिड मोड में; उत्तराखंड में शीतलहर का ऑरेंज अलर्ट",
  linked_article_id: "art-1",
  linked_article_url: "/india/delhi-pollution-grap-4-primary-schools-hybrid",
  expires_at: hoursFromNowIST(6),
  priority: 1,
  is_breaking: true,
};

export const SEED_VISUAL_STORIES: VisualStoryItem[] = [
  {
    id: "vs-1",
    title_hi: "GRAP-4 में क्या खुला रहेगा और क्या बंद? 5 कार्ड में जानें पूरा नियम",
    slug_en: "grap-4-rules-5-cards-hindi",
    category_hi: "देश",
    cover_image_url:
      "https://images.unsplash.com/photo-1758483928137-0256e3391ddd?auto=format&fit=crop&w=720&h=1280&q=80",
    slides_count: 6,
    published_at: minutesAgoIST(40),
  },
  {
    id: "vs-2",
    title_hi: "सर्दियों में पहाड़ों की यात्रा से पहले इन 7 सावधानियों का रखें ध्यान",
    slug_en: "winter-hill-travel-safety-tips",
    category_hi: "उत्तराखंड",
    cover_image_url:
      "https://images.unsplash.com/photo-1742281415310-87bd38281ef1?auto=format&fit=crop&w=720&h=1280&q=80",
    slides_count: 7,
    published_at: minutesAgoIST(120),
  },
  {
    id: "vs-3",
    title_hi: "UPI Lite की नई सीमा से रोज़मर्रा के छोटे भुगतान कैसे होंगे आसान",
    slug_en: "upi-lite-new-limit-explained",
    category_hi: "बिज़नेस",
    cover_image_url:
      "https://images.unsplash.com/photo-1556742521-9713bf272865?auto=format&fit=crop&w=720&h=1280&q=80",
    slides_count: 5,
    published_at: minutesAgoIST(190),
  },
  {
    id: "vs-4",
    title_hi: "टेस्ट सीरीज के लिए भारतीय तेज़ गेंदबाज़ी आक्रमण की खास रणनीति",
    slug_en: "team-india-pace-attack-strategy",
    category_hi: "खेल",
    cover_image_url:
      "https://images.unsplash.com/photo-1774600551165-547a9cc22264?auto=format&fit=crop&w=720&h=1280&q=80",
    slides_count: 6,
    published_at: minutesAgoIST(260),
  },
  {
    id: "vs-5",
    title_hi: "हिंदी एआई वॉयस टूल्स: छात्रों और किसानों को मिलने वाले 5 बड़े फायदे",
    slug_en: "hindi-ai-voice-tools-benefits",
    category_hi: "टेक",
    cover_image_url:
      "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=720&h=1280&q=80",
    slides_count: 5,
    published_at: minutesAgoIST(350),
  },
];

export const SEED_VIDEO_REPORTS: VideoReportItem[] = [
  {
    id: "vid-1",
    title_hi: "ग्राउंड रिपोर्ट: दिल्ली में GRAP-4 लागू होने के बाद यातायात व निर्माण स्थलों का हाल",
    slug_en: "ground-report-delhi-grap-4-traffic",
    duration_label: "04:18",
    thumbnail_url:
      "https://images.unsplash.com/photo-1776253066338-5d7131f30f2d?auto=format&fit=crop&w=1200&h=675&q=80",
    youtube_url: "https://www.youtube.com/@DDnews",
    category_hi: "देश",
    published_at: minutesAgoIST(50),
  },
  {
    id: "vid-2",
    title_hi: "आरबीआई पॉलिसी एक्सप्लेनर: ब्याज दर स्थिर रहने का आपकी होम लोन EMI पर असर",
    slug_en: "rbi-policy-explainer-home-loan-emi",
    duration_label: "03:45",
    thumbnail_url:
      "https://images.unsplash.com/photo-1565374392032-8007fb37c26e?auto=format&fit=crop&w=1200&h=675&q=80",
    youtube_url: "https://www.youtube.com/@PIBIndia",
    category_hi: "बिज़नेस",
    published_at: minutesAgoIST(140),
  },
  {
    id: "vid-3",
    title_hi: "देहरादून से स्पेशल रिपोर्ट: पहाड़ी इलाकों में बर्फबारी और पर्यटन तैयारियां",
    slug_en: "dehradun-special-report-snowfall-tourism",
    duration_label: "05:12",
    thumbnail_url:
      "https://images.unsplash.com/photo-1689354376922-3977230082da?auto=format&fit=crop&w=1200&h=675&q=80",
    youtube_url: "https://www.youtube.com/@DDnews",
    category_hi: "उत्तराखंड",
    published_at: minutesAgoIST(240),
  },
  {
    id: "vid-4",
    title_hi: "संसद विश्लेषण: शीतकालीन सत्र के प्रमुख विधेयक और बहस के मुख्य बिंदु",
    slug_en: "parliament-analysis-winter-session-bills",
    duration_label: "06:05",
    thumbnail_url:
      "https://images.unsplash.com/photo-1760872645518-8d0ee5ce9098?auto=format&fit=crop&w=1200&h=675&q=80",
    youtube_url: "https://www.youtube.com/@SansadTV",
    category_hi: "राजनीति",
    published_at: minutesAgoIST(320),
  },
];

export const SEED_AD_SLOTS: Record<string, AdSlot> = {
  home_top: {
    id: "ad-home-top",
    slot_key: "home_top",
    ad_code: "",
    min_height_desktop: 90,
    min_height_mobile: 100,
    is_active: true,
  },
  home_mid_1: {
    id: "ad-home-mid-1",
    slot_key: "home_mid_1",
    ad_code: "",
    min_height_desktop: 250,
    min_height_mobile: 250,
    is_active: true,
  },
  home_mid_2: {
    id: "ad-home-mid-2",
    slot_key: "home_mid_2",
    ad_code: "",
    min_height_desktop: 250,
    min_height_mobile: 250,
    is_active: true,
  },
  home_mid_3: {
    id: "ad-home-mid-3",
    slot_key: "home_mid_3",
    ad_code: "",
    min_height_desktop: 250,
    min_height_mobile: 250,
    is_active: true,
  },
  article_inline_1: {
    id: "ad-article-inline-1",
    slot_key: "article_inline_1",
    ad_code: "",
    min_height_desktop: 250,
    min_height_mobile: 250,
    is_active: true,
  },
  category_top: {
    id: "ad-category-top",
    slot_key: "category_top",
    ad_code: "",
    min_height_desktop: 90,
    min_height_mobile: 100,
    is_active: true,
  },
};
