export default function SuperAdminSupportPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-white">Tenant Support Desk</h1>
      <div className="rounded-lg border border-stone-800 bg-[#181A1F] p-5 text-sm text-stone-300 space-y-3">
        <div className="flex justify-between border-b border-stone-800 pb-3">
          <div>
            <p className="font-semibold text-white">Heaven Interiors — Custom Domain CNAME Onboarding</p>
            <p className="text-xs text-stone-400">Priority: Normal · Status: Resolved</p>
          </div>
          <span className="text-xs text-[#FFD21F]">KR Support</span>
        </div>
        <div>
          <p className="font-semibold text-white">Apex Commercial Interiors — Request Enterprise Inventory Trial</p>
          <p className="text-xs text-stone-400">Priority: Low · Use Feature Controls to enable Inventory module</p>
        </div>
      </div>
    </div>
  );
}
