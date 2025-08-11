import PageHeader from '@/components/page-header';
import RouteOptimizationClient from './route-optimization-client';

// Mock data for pending deliveries
const pendingDeliveries = [
  { id: 'DEL002', customer: 'Sunita Sharma', address: '456, Park Street, Kolkata, West Bengal 700016' },
  { id: 'DEL003', customer: 'Priya Patel', address: 'F-Block, Inner Circle, Connaught Place, New Delhi, Delhi 110001' },
  { id: 'DEL004', customer: 'Anjali Gupta', address: '234, Anna Salai, Thousand Lights, Chennai, Tamil Nadu 600006' },
  { id: 'DEL006', customer: 'Rajesh Kumar', address: 'Flat 501, Sunshine Apartments, Andheri West, Mumbai, Maharashtra 400058' },
  { id: 'DEL007', customer: 'Vikram Singh', address: 'C-9, Udyog Vihar, Phase 1, Gurgaon, Haryana 122016' },
  { id: 'DEL008', customer: 'Amit Sharma', address: 'A-123, Sector 62, Noida, Uttar Pradesh 201309' },
];

export default function RouteOptimizerPage() {
  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
      <PageHeader
        title="AI Route Optimizer"
        description="Select pending deliveries to generate the most efficient route."
      />
      <RouteOptimizationClient pendingDeliveries={pendingDeliveries} />
    </div>
  );
}
