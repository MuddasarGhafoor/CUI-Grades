import { CgpaApp } from "@/components/cgpa/cgpa-app";
import { CalculatorHeader } from "@/components/voice/calculator-header";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  path: "/cgpa-calculator",
  title: "CGPA Calculator",
  description: "Calculate your overall CUI CGPA from each semester's GPA and credit hours.",
});

export default function CgpaCalculatorPage() {
  return (
    <>
      <CalculatorHeader tone="violet" title="CGPA Calculator" />
      <CgpaApp />
    </>
  );
}
