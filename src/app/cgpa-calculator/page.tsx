import { CgpaApp } from "@/components/cgpa/cgpa-app";
import { ExportActions } from "@/components/export/export-actions";
import { PageHeader } from "@/components/ui/page-header";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  path: "/cgpa-calculator",
  title: "CGPA Calculator",
  description:
    "Calculate your CUI CGPA: enter your credit hours and CGPA so far plus this semester, or every semester one by one.",
});

export default function CgpaCalculatorPage() {
  return (
    <>
      <PageHeader tone="violet" title="CGPA Calculator" actions={<ExportActions page="cgpa" />} />
      <CgpaApp />
    </>
  );
}
