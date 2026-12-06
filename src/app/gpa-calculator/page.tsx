import { ExportActions } from "@/components/export/export-actions";
import { SendButton } from "@/components/send/send-button";
import { GpaApp } from "@/components/gpa/gpa-app";
import { PageHeader } from "@/components/ui/page-header";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  path: "/gpa-calculator",
  title: "GPA Calculator",
  description: "Calculate your CUI semester GPA: pick each course's credit hours and grade, then save it as an image or PDF.",
});

export default function GpaCalculatorPage() {
  return (
    <>
      <PageHeader
        tone="blue"
        title="GPA Calculator"
        actions={
          <>
            <SendButton from="gpa" />
            <ExportActions page="gpa" />
          </>
        }
      />
      <GpaApp />
    </>
  );
}
