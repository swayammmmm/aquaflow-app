import PageHeader from '@/components/page-header';
import ScannerClient from './scanner-client';

export default function ScannerPage() {
  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
      <PageHeader
        title="QR Code Scanner"
        description="Scan water jars for delivery and return tracking."
      />
      <ScannerClient />
    </div>
  );
}
