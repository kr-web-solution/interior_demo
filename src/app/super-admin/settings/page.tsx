export default function SuperAdminSettingsPage() {
  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="text-xl font-semibold text-white">KR Interior360 Platform Settings</h1>
      <div className="rounded-lg border border-stone-800 bg-[#181A1F] p-6 space-y-3 text-xs text-stone-300">
        <p><strong className="text-white">Platform Owner:</strong> KR Web Solution</p>
        <p><strong className="text-white">Mode:</strong> Frontend-Only Interactive SaaS Demonstration (`localStorage` persistence)</p>
        <p><strong className="text-white">Future Backend Target:</strong> FastAPI + PostgreSQL REST API</p>
        <p className="text-[#FFD21F]">Note: Demo authentication, billing, and external messaging are simulated in-browser.</p>
      </div>
    </div>
  );
}
