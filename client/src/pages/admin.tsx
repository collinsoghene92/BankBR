import { FundManagement } from "@/components/admin/fund-management";

export default function Admin() {
  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-gray-900 font-roboto-slab">Painel Administrativo</h2>
      <FundManagement />
    </div>
  );
}
