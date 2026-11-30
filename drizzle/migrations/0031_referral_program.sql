ALTER TYPE public.tx_type ADD VALUE IF NOT EXISTS 'referral_earning';

CREATE TABLE public.referral_codes (
  code text PRIMARY KEY CHECK (code ~ '^[A-Z0-9_]{3,32}$'),
  owner_id uuid NOT NULL,
  percent numeric NOT NULL DEFAULT 0.5 CHECK (percent > 0 AND percent < 5),
  duration_days integer CHECK (duration_days IS NULL OR duration_days > 0),
  is_custom boolean NOT NULL DEFAULT false,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX referral_codes_one_personal ON public.referral_codes(owner_id) WHERE NOT is_custom;
GRANT SELECT ON public.referral_codes TO authenticated;
GRANT ALL ON public.referral_codes TO service_role;
ALTER TABLE public.referral_codes ENABLE ROW LEVEL SECURITY;
CREATE POLICY referral_codes_read ON public.referral_codes FOR SELECT TO authenticated
  USING (owner_id = auth.uid() OR public.has_role(auth.uid(),'admin'));

CREATE TABLE public.referrals (
  referred_id uuid PRIMARY KEY,
  referrer_id uuid NOT NULL,
  code text NOT NULL,
  percent numeric NOT NULL,
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (referred_id <> referrer_id)
);
CREATE INDEX referrals_referrer_idx ON public.referrals(referrer_id);
GRANT SELECT ON public.referrals TO authenticated;
GRANT ALL ON public.referrals TO service_role;
ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;
CREATE POLICY referrals_read ON public.referrals FOR SELECT TO authenticated
  USING (referrer_id = auth.uid() OR public.has_role(auth.uid(),'admin'));

CREATE TABLE public.referral_earnings (
  order_id uuid PRIMARY KEY,
  referrer_id uuid NOT NULL,
  referred_id uuid NOT NULL,
  code text NOT NULL,
  order_amount numeric NOT NULL,
  percent numeric NOT NULL,
  amount numeric NOT NULL CHECK (amount >= 0),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  settled_at timestamptz
);
CREATE INDEX referral_earnings_referrer_idx ON public.referral_earnings(referrer_id);
GRANT SELECT ON public.referral_earnings TO authenticated;
GRANT ALL ON public.referral_earnings TO service_role;
ALTER TABLE public.referral_earnings ENABLE ROW LEVEL SECURITY;
CREATE POLICY referral_earnings_read ON public.referral_earnings FOR SELECT TO authenticated
  USING (referrer_id = auth.uid() OR public.has_role(auth.uid(),'admin'));

-- personal code generator
CREATE OR REPLACE FUNCTION public._ensure_personal_code(_uid uuid) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _c text;
BEGIN
  SELECT code INTO _c FROM public.referral_codes WHERE owner_id = _uid AND NOT is_custom;
  IF _c IS NOT NULL THEN RETURN _c; END IF;
  _c := 'N' || upper(substr(replace(_uid::text,'-',''),1,8));
  WHILE EXISTS (SELECT 1 FROM public.referral_codes WHERE code = _c) LOOP
    _c := 'N' || upper(substr(md5(random()::text),1,8));
  END LOOP;
  INSERT INTO public.referral_codes(code, owner_id, percent, duration_days, is_custom) VALUES (_c, _uid, 0.5, 90, false);
  RETURN _c;
END $$;
REVOKE ALL ON FUNCTION public._ensure_personal_code(uuid) FROM PUBLIC, anon, authenticated;

INSERT INTO public.referral_codes(code, owner_id, percent, duration_days, is_custom)
SELECT 'N' || upper(substr(replace(id::text,'-',''),1,8)), id, 0.5, 90, false FROM public.profiles
ON CONFLICT DO NOTHING;

-- attach referral at signup (never blocks signup)
CREATE OR REPLACE FUNCTION public.handle_new_user_referral() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _code text; _rc public.referral_codes%ROWTYPE;
BEGIN
  BEGIN
    PERFORM public._ensure_personal_code(NEW.id);
    _code := upper(trim(coalesce(NEW.raw_user_meta_data->>'referral_code','')));
    IF _code <> '' THEN
      SELECT * INTO _rc FROM public.referral_codes WHERE code = _code AND active;
      IF FOUND AND _rc.owner_id <> NEW.id THEN
        INSERT INTO public.referrals(referred_id, referrer_id, code, percent, expires_at)
        VALUES (NEW.id, _rc.owner_id, _rc.code, _rc.percent,
          CASE WHEN _rc.duration_days IS NULL THEN NULL ELSE now() + make_interval(days => _rc.duration_days) END)
        ON CONFLICT DO NOTHING;
      END IF;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'referral attach failed: %', SQLERRM;
  END;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.handle_new_user_referral() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER on_auth_user_referral AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_referral();

-- commission lifecycle driven by order status
CREATE OR REPLACE FUNCTION public.trg_referral_order() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _r public.referrals%ROWTYPE; _e public.referral_earnings%ROWTYPE; _amt numeric;
BEGIN
  IF TG_OP = 'INSERT' OR (NEW.status IS DISTINCT FROM OLD.status AND NEW.status = 'escrow_held') THEN
    IF NEW.status IN ('escrow_held','shipped') THEN
      SELECT * INTO _r FROM public.referrals WHERE referred_id = NEW.buyer_id;
      IF FOUND AND (_r.expires_at IS NULL OR NEW.created_at <= _r.expires_at)
         AND _r.referrer_id <> NEW.seller_id AND _r.referrer_id <> NEW.buyer_id THEN
        _amt := round(least(NEW.amount * _r.percent / 100, NEW.fee), 2);
        IF _amt > 0 THEN
          INSERT INTO public.referral_earnings(order_id, referrer_id, referred_id, code, order_amount, percent, amount)
          VALUES (NEW.id, _r.referrer_id, NEW.buyer_id, _r.code, NEW.amount, _r.percent, _amt)
          ON CONFLICT DO NOTHING;
        END IF;
      END IF;
    END IF;
  END IF;

  IF TG_OP = 'UPDATE' AND NEW.status IS DISTINCT FROM OLD.status THEN
    SELECT * INTO _e FROM public.referral_earnings WHERE order_id = NEW.id AND status = 'pending' FOR UPDATE;
    IF FOUND THEN
      IF NEW.status = 'completed' THEN
        UPDATE public.wallets SET balance = balance + _e.amount, updated_at = now() WHERE user_id = _e.referrer_id;
        INSERT INTO public.wallet_transactions(user_id, type, amount, reference)
          VALUES (_e.referrer_id, 'referral_earning', _e.amount, NEW.id::text);
        UPDATE public.referral_earnings SET status = 'paid', settled_at = now() WHERE order_id = NEW.id;
      ELSIF NEW.status IN ('refunded','cancelled') THEN
        UPDATE public.referral_earnings SET status = 'cancelled', settled_at = now() WHERE order_id = NEW.id;
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.trg_referral_order() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER referral_order_lifecycle AFTER INSERT OR UPDATE OF status ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.trg_referral_order();

-- user summary
CREATE OR REPLACE FUNCTION public.my_referral_summary()
RETURNS TABLE(code text, percent numeric, duration_days integer, referred_count bigint, pending_amount numeric, paid_amount numeric)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid := auth.uid(); _c text;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'غير مصرح'; END IF;
  _c := public._ensure_personal_code(_uid);
  RETURN QUERY SELECT rc.code, rc.percent, rc.duration_days,
    (SELECT count(*) FROM public.referrals r WHERE r.referrer_id = _uid),
    coalesce((SELECT sum(amount) FROM public.referral_earnings e WHERE e.referrer_id = _uid AND e.status='pending'),0),
    coalesce((SELECT sum(amount) FROM public.referral_earnings e WHERE e.referrer_id = _uid AND e.status='paid'),0)
  FROM public.referral_codes rc WHERE rc.code = _c;
END $$;
REVOKE ALL ON FUNCTION public.my_referral_summary() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_referral_summary() TO authenticated;

-- admin tools
CREATE OR REPLACE FUNCTION public.admin_create_referral_code(_code text, _owner_email text, _percent numeric, _duration_days integer)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _owner uuid; _c text := upper(trim(_code));
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'غير مصرح'; END IF;
  IF _c !~ '^[A-Z0-9_]{3,32}$' THEN RAISE EXCEPTION 'الكود يجب أن يكون 3-32 حرفاً إنجليزياً أو رقماً'; END IF;
  IF _percent IS NULL OR _percent <= 0 OR _percent >= 5 THEN RAISE EXCEPTION 'النسبة يجب أن تكون أكبر من 0 وأقل من 5%%'; END IF;
  IF _duration_days IS NOT NULL AND _duration_days <= 0 THEN RAISE EXCEPTION 'المدة غير صحيحة'; END IF;
  SELECT id INTO _owner FROM auth.users WHERE lower(email) = lower(trim(_owner_email));
  IF _owner IS NULL THEN RAISE EXCEPTION 'لا يوجد حساب بهذا البريد'; END IF;
  IF EXISTS (SELECT 1 FROM public.referral_codes WHERE code = _c) THEN RAISE EXCEPTION 'الكود مستخدم مسبقاً'; END IF;
  INSERT INTO public.referral_codes(code, owner_id, percent, duration_days, is_custom) VALUES (_c, _owner, _percent, _duration_days, true);
END $$;
REVOKE ALL ON FUNCTION public.admin_create_referral_code(text,text,numeric,integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_create_referral_code(text,text,numeric,integer) TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_set_referral_code_active(_code text, _active boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'غير مصرح'; END IF;
  UPDATE public.referral_codes SET active = _active WHERE code = upper(_code) AND is_custom;
END $$;
REVOKE ALL ON FUNCTION public.admin_set_referral_code_active(text,boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_referral_code_active(text,boolean) TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_referral_report()
RETURNS TABLE(code text, owner_id uuid, owner_name text, owner_email text, is_custom boolean, active boolean,
  percent numeric, duration_days integer, referred_count bigint, sales_volume numeric, pending_amount numeric, paid_amount numeric)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'غير مصرح'; END IF;
  RETURN QUERY SELECT rc.code, rc.owner_id, p.display_name, u.email::text, rc.is_custom, rc.active, rc.percent, rc.duration_days,
    (SELECT count(*) FROM public.referrals r WHERE r.code = rc.code),
    coalesce((SELECT sum(e.order_amount) FROM public.referral_earnings e WHERE e.code = rc.code AND e.status <> 'cancelled'),0),
    coalesce((SELECT sum(e.amount) FROM public.referral_earnings e WHERE e.code = rc.code AND e.status = 'pending'),0),
    coalesce((SELECT sum(e.amount) FROM public.referral_earnings e WHERE e.code = rc.code AND e.status = 'paid'),0)
  FROM public.referral_codes rc
  LEFT JOIN public.profiles p ON p.id = rc.owner_id
  LEFT JOIN auth.users u ON u.id = rc.owner_id
  WHERE rc.is_custom OR EXISTS (SELECT 1 FROM public.referrals r WHERE r.code = rc.code)
  ORDER BY rc.is_custom DESC, rc.created_at DESC;
END $$;
REVOKE ALL ON FUNCTION public.admin_referral_report() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_referral_report() TO authenticated;