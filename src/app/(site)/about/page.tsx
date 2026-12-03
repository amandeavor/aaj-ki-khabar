import type { Metadata } from "next";
import Link from "next/link";
import { CompliancePageShell } from "@/components/layout/CompliancePageShell";
import { getAllAuthors } from "@/lib/cms/repository";

export const metadata: Metadata = {
  title: "हमारे बारे में (About Us)",
  description:
    "आज की खबर (aajkikhabar.in) की संपादकीय दृष्टि, स्वामित्व विवरण और पत्रकारिता मिशन।",
};

export default function AboutPage() {
  const authors = getAllAuthors();

  return (
    <CompliancePageShell
      title="हमारे बारे में — आज की खबर"
      subtitle="निष्पक्ष, तथ्यपरक और जनहितैषी हिंदी डिजिटल पत्रकारिता के लिए समर्पित समाचार मंच।"
      lastUpdated="2 दिसंबर 2026"
    >
      <p>
        <strong>आज की खबर (aajkikhabar.in)</strong> एक स्वतंत्र हिंदी डिजिटल समाचार पोर्टल है, जिसका संचालन{" "}
        <strong>Aaj Ki Khabar Digital Media Pvt. Ltd.</strong> द्वारा किया जाता है। हमारा उद्देश्य भारत के हर हिंदी भाषी पाठक तक राष्ट्रीय, राज्य, स्थानीय प्रशासन, राजनीति, अर्थव्यवस्था, खेल और तकनीक से जुड़ी विश्वसनीय खबरें सरल एवं सटीक भाषा में पहुंचाना है।
      </p>

      <h2 className="text-xl font-bold text-neutral-950 pt-2">
        हमारी पत्रकारिता के मूल सिद्धांत
      </h2>
      <ul className="list-disc pl-6 space-y-2">
        <li>तथ्यों की दोहरी पुष्टि के बिना कोई भी समाचार प्रकाशित न करना।</li>
        <li>ब्रेकिंग न्यूज़ और सनसनीखेज दावों की जगह संदर्भ, डेटा और ग्राउंड रिपोर्टिंग को प्राथमिकता।</li>
        <li>Google E-E-A-T मानकों के अनुरूप स्पष्ट लेखक परिचय, स्रोत पारदर्शिता और समयबद्ध सुधार नीति।</li>
      </ul>

      <h2 className="text-xl font-bold text-neutral-950 pt-2">
        प्रमुख संपादकीय टीम
      </h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {authors.map((author) => (
          <div key={author.id} className="border border-neutral-300 bg-neutral-50 p-3">
            <Link
              href={`/author/${author.slug}`}
              className="font-bold text-neutral-950 hover:underline"
            >
              {author.name_hi}
            </Link>
            <p className="text-xs font-semibold text-neutral-600">
              {author.designation_hi}
            </p>
            <p className="mt-1 text-xs leading-[1.7] text-neutral-700">
              {author.bio_hi}
            </p>
          </div>
        ))}
      </div>
    </CompliancePageShell>
  );
}
