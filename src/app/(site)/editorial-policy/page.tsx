import type { Metadata } from "next";
import { CompliancePageShell } from "@/components/layout/CompliancePageShell";

export const metadata: Metadata = {
  title: "संपादकीय एवं तथ्य-जांच नीति (Editorial & Fact-Check Policy)",
  description:
    "आज की खबर की संपादकीय प्रक्रिया, भूमिका-आधारित समीक्षा प्रणाली (RBAC) और तथ्य-जांच मानक।",
};

export default function EditorialPolicyPage() {
  return (
    <CompliancePageShell
      title="संपादकीय एवं तथ्य-जांच नीति"
      subtitle="समाचार लेखन, संपादकीय समीक्षा, स्रोत सत्यापन और तथ्य-जांच के हमारे अनिवार्य मानक।"
      lastUpdated="2 दिसंबर 2026"
    >
      <h2 className="text-xl font-bold text-neutral-950">
        1. त्रि-स्तरीय संपादकीय समीक्षा प्रणाली
      </h2>
      <p>
        आज की खबर पर प्रत्येक रिपोर्ट प्रकाशन से पहले तीन स्तरों की जांच से गुजरती है:
      </p>
      <ul className="list-disc pl-6 space-y-1.5">
        <li>
          <strong>रिपोर्टर (Reporter):</strong> प्राथमिक स्रोतों, आधिकारिक दस्तावेजों और प्रत्यक्ष साक्षात्कार के आधार पर ड्राफ्ट तैयार कर समीक्षा कतार में भेजता है।
        </li>
        <li>
          <strong>सब-एडिटर / डेस्क एडिटर (Sub-Editor):</strong> भाषा की शुद्धता, Unicode मानक, फोटो क्रेडिट, SEO मेटाडेटा और कानूनी अनुपालन की पुष्टि के बाद ही प्रकाशन की अनुमति देता है।
        </li>
        <li>
          <strong>मुख्य संपादक (Chief Editor):</strong> संवेदनशील रिपोर्ट, संपादकीय लेख, ब्रेकिंग टिकर और तथ्य-जांच कॉलआउट की अंतिम निगरानी करते हैं।
        </li>
      </ul>

      <h2 className="text-xl font-bold text-neutral-950 pt-2">
        2. तथ्य-जांच (Fact-Checking) दिशानिर्देश
      </h2>
      <p>
        वायरल दावों, सोशल मीडिया पोस्ट या अधूरे आंकड़ों को समाचार का रूप देने से पहले आधिकारिक सरकारी पोर्टल, प्रेस विज्ञप्ति और संबंधित प्राधिकरण से पुष्टि अनिवार्य है। भ्रामक दावों के खंडन के लिए लेख के भीतर स्पष्ट{" "}
        <strong>तथ्य जांच (Fact-Check)</strong> बॉक्स प्रदर्शित किया जाता है।
      </p>

      <h2 className="text-xl font-bold text-neutral-950 pt-2">
        3. विज्ञापन और संपादकीय स्वतंत्रता
      </h2>
      <p>
        विज्ञापन सामग्री और संपादकीय समाचारों को स्पष्ट रूप से अलग रखा जाता है। किसी भी प्रायोजित सामग्री पर स्पष्ट लेबल लगाया जाता है ताकि पाठकों को किसी प्रकार का भ्रम न हो।
      </p>
    </CompliancePageShell>
  );
}
