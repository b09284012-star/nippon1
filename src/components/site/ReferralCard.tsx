import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Copy, Gift } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n";
import { formatUsd } from "@/lib/media";

export function ReferralCard({ userId }: { userId: string }) {
  const { t } = useLanguage();
  const q = useQuery({
    queryKey: ["my-referral", userId],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("my_referral_summary");
      if (error) throw error;
      return data?.[0] ?? null;
    },
  });
  const s = q.data;
  const link = s && typeof window !== "undefined" ? `${window.location.origin}/auth?ref=${s.code}` : "";
  const copy = async () => { await navigator.clipboard.writeText(link); toast.success(t("تم نسخ رابط الإحالة")); };
  return (
    <div className="glass mt-6 rounded-3xl p-6">
      <h2 className="flex items-center gap-2 font-display text-xl font-bold"><Gift className="size-5 text-primary" />{t("أرباح الإحالة والتسويق")}</h2>
      {!s ? <p className="mt-3 text-sm text-muted-foreground">{q.isError ? t("تعذر تحميل بيانات الإحالة") : t("جارٍ التحميل…")}</p> : <>
        <p className="mt-2 text-sm text-muted-foreground">
          {t("شارك رابطك واحصل على")} {Number(s.percent)}% {t("من قيمة كل صفقة مكتملة يشتريها من سجّل عبرك")}
          {s.duration_days ? ` ${t("لمدة")} ${s.duration_days} ${t("يوماً من تسجيله")}` : ""}.
        </p>
        <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
          <code dir="ltr" className="min-w-0 truncate rounded-xl border border-border bg-background/40 px-3 py-2 text-sm">{link}</code>
          <Button variant="outline" onClick={() => void copy()} className="shrink-0"><Copy className="size-4" />{t("نسخ")}</Button>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">{t("كود الإحالة")}: <span dir="ltr" className="font-mono">{s.code}</span></p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <Stat label={t("المسجلون عبرك")} value={String(s.referred_count)} />
          <Stat label={t("عمولات معلقة")} value={formatUsd(s.pending_amount)} />
          <Stat label={t("أرباح أضيفت لمحفظتك")} value={formatUsd(s.paid_amount)} />
        </div>
        <p className="mt-3 text-xs text-muted-foreground">{t("العمولة المعلقة تُضاف لمحفظتك بعد اكتمال الطلب، وتُلغى إذا استُرجع المبلغ للمشتري.")}</p>
        <Button asChild className="mt-4"><Link to="/wallet">{t("سحب الرصيد")}</Link></Button>
      </>}
    </div>
  );
}
function Stat({ label, value }: { label: string; value: string }) {
  return <div className="rounded-2xl border border-border bg-background/30 p-4"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 font-display text-lg font-bold" dir="ltr">{value}</p></div>;
}
