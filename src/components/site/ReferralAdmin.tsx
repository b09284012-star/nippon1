import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useLanguage } from "@/lib/i18n";
import { formatUsd } from "@/lib/media";

export function ReferralAdmin() {
  const { t } = useLanguage();
  const qc = useQueryClient();
  const report = useQuery({
    queryKey: ["admin-referrals"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("admin_referral_report");
      if (error) throw error;
      return data ?? [];
    },
  });
  const [f, setF] = useState({ code: "", email: "", percent: "0.5", days: "" });
  const [busy, setBusy] = useState(false);
  const create = async () => {
    setBusy(true);
    const { error } = await supabase.rpc("admin_create_referral_code", {
      _code: f.code, _owner_email: f.email, _percent: Number(f.percent),
      _duration_days: (f.days.trim() ? Number(f.days) : null) as number,
    });
    setBusy(false);
    if (error) { toast.error(t("تعذر إنشاء الكود"), { description: error.message }); return; }
    toast.success(t("تم إنشاء كود المسوّق"));
    setF({ code: "", email: "", percent: "0.5", days: "" });
    void qc.invalidateQueries({ queryKey: ["admin-referrals"] });
  };
  const toggle = async (code: string, active: boolean) => {
    const { error } = await supabase.rpc("admin_set_referral_code_active", { _code: code, _active: active });
    if (error) toast.error(error.message);
    void qc.invalidateQueries({ queryKey: ["admin-referrals"] });
  };
  const rows = report.data ?? [];
  const pending = rows.reduce((a, r) => a + Number(r.pending_amount), 0);
  const paid = rows.reduce((a, r) => a + Number(r.paid_amount), 0);
  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-3">
        <Box label={t("عمولات إحالة معلقة")} value={formatUsd(pending)} />
        <Box label={t("عمولات إحالة مدفوعة")} value={formatUsd(paid)} />
        <Box label={t("الأكواد النشطة")} value={String(rows.filter((r) => r.active).length)} />
      </div>
      <div className="glass rounded-3xl p-5">
        <h3 className="font-display text-lg font-bold">{t("إنشاء كود مسوّق مخصص")}</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Input dir="ltr" placeholder="VIP_MINER" aria-label={t("الكود")} value={f.code} onChange={(e) => setF({ ...f, code: e.target.value.toUpperCase() })} />
          <Input dir="ltr" type="email" placeholder="marketer@email.com" aria-label={t("بريد حساب المسوّق")} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
          <Input dir="ltr" type="number" step="0.05" min="0.05" max="4.95" aria-label={t("النسبة %")} placeholder={t("النسبة %")} value={f.percent} onChange={(e) => setF({ ...f, percent: e.target.value })} />
          <Input dir="ltr" type="number" min="1" aria-label={t("المدة بالأيام (فارغ = بلا انتهاء)")} placeholder={t("المدة بالأيام (فارغ = بلا انتهاء)")} value={f.days} onChange={(e) => setF({ ...f, days: e.target.value })} />
        </div>
        <p className="mt-2 text-xs text-muted-foreground">{t("النسبة من قيمة الصفقة وتُخصم من عمولة المنصة، ويجب أن تكون أقل من 5%.")}</p>
        <Button className="mt-4" disabled={busy || !f.code || !f.email} onClick={() => void create()}>{t("إنشاء الكود")}</Button>
      </div>
      <div className="glass overflow-x-auto rounded-3xl p-2">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="text-muted-foreground"><tr>
            {["الكود", "صاحب الكود", "النسبة", "المدة", "المسجلون", "حجم المبيعات", "معلقة", "مدفوعة", "نشط"].map((h) => <th key={h} className="p-3 text-start">{t(h)}</th>)}
          </tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={9} className="p-6 text-center text-muted-foreground">{t("لا توجد إحالات بعد")}</td></tr>}
            {rows.map((r) => <tr key={r.code} className="border-t border-border">
              <td className="p-3 font-mono" dir="ltr">{r.code} {r.is_custom && <Badge variant="secondary">{t("مسوّق")}</Badge>}</td>
              <td className="p-3"><div>{r.owner_name}</div><div className="text-xs text-muted-foreground" dir="ltr">{r.owner_email}</div></td>
              <td className="p-3" dir="ltr">{Number(r.percent)}%</td>
              <td className="p-3">{r.duration_days ? `${r.duration_days} ${t("يوم")}` : t("بلا انتهاء")}</td>
              <td className="p-3">{String(r.referred_count)}</td>
              <td className="p-3" dir="ltr">{formatUsd(r.sales_volume)}</td>
              <td className="p-3" dir="ltr">{formatUsd(r.pending_amount)}</td>
              <td className="p-3" dir="ltr">{formatUsd(r.paid_amount)}</td>
              <td className="p-3">{r.is_custom ? <Switch checked={r.active} onCheckedChange={(v) => void toggle(r.code, v)} aria-label={t("نشط")} /> : "—"}</td>
            </tr>)}
          </tbody>
        </table>
      </div>
    </div>
  );
}
function Box({ label, value }: { label: string; value: string }) {
  return <div className="glass rounded-2xl p-4"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 font-display text-xl font-bold" dir="ltr">{value}</p></div>;
}
