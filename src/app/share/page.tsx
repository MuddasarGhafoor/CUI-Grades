import { ShareApp } from "@/components/share/share-app";
import { PageHeader } from "@/components/ui/page-header";
import { SHARE } from "@/lib/nav";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  path: SHARE.href,
  title: "Share Records",
  description: "Move your internal marks, GPA and CGPA to another phone, laptop or account with a link or QR code. No sign-in needed.",
});

export default function SharePage() {
  return (
    <>
      <PageHeader
        tone="green"
        compact
        title="Share"
        description="Move your records to another phone, laptop or account with a link or QR code. No sign-in needed."
      />
      <ShareApp />
    </>
  );
}
