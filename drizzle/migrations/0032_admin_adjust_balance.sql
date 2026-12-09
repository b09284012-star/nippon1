CREATE OR REPLACE FUNCTION public.admin_adjust_balance(_user_id uuid, _amount numeric, _reason text)
RETURNS numeric LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE _before numeric; _after numeric; _admin uuid := auth.uid(); _r text := trim(coalesce(_reason,''));
 _an text; _ae text; _tn text; _te text;
BEGIN
  IF _admin IS NULL OR NOT public.has_role(_admin,'admin') THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  IF _amount IS NULL OR _amount = 0 OR abs(_amount) > 1000000 THEN RAISE EXCEPTION 'INVALID_AMOUNT'; END IF;
  IF length(_r) < 3 OR length(_r) > 300 THEN RAISE EXCEPTION 'REASON_REQUIRED'; END IF;
  SELECT balance INTO _before FROM public.wallets WHERE user_id=_user_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'WALLET_NOT_FOUND'; END IF;
  _amount := round(_amount, 2);
  IF _before + _amount < 0 THEN RAISE EXCEPTION 'NEGATIVE_BALANCE'; END IF;
  UPDATE public.wallets SET balance=balance+_amount, updated_at=now() WHERE user_id=_user_id RETURNING balance INTO _after;
  INSERT INTO public.wallet_transactions(user_id,type,amount,status,reference)
  VALUES(_user_id, CASE WHEN _amount>0 THEN 'deposit'::tx_type ELSE 'withdrawal'::tx_type END, _amount, 'completed',
    CASE WHEN _amount>0 THEN 'ADMIN_CREDIT: ' ELSE 'ADMIN_DEBIT: ' END || left(_r,200));
  SELECT p.display_name, u.email::text INTO _an,_ae FROM auth.users u LEFT JOIN public.profiles p ON p.id=u.id WHERE u.id=_admin;
  SELECT p.display_name, u.email::text INTO _tn,_te FROM auth.users u LEFT JOIN public.profiles p ON p.id=u.id WHERE u.id=_user_id;
  INSERT INTO public.admin_audit_logs(action,admin_id,admin_name,admin_email,target_id,target_name,target_email,details)
  VALUES(CASE WHEN _amount>0 THEN 'balance_credit' ELSE 'balance_debit' END,_admin,_an,_ae,_user_id,_tn,_te,
    format('amount=%s; before=%s; after=%s; reason=%s', _amount, _before, _after, _r));
  INSERT INTO public.notifications(user_id,title,body,link)
  VALUES(_user_id, CASE WHEN _amount>0 THEN 'تمت إضافة رصيد إلى محفظتك' ELSE 'تم خصم رصيد من محفظتك' END,
    format('المبلغ: %s$ • السبب: %s • الرصيد الحالي: %s$', abs(_amount), _r, _after), '/wallet');
  RETURN _after;
END $$;
REVOKE EXECUTE ON FUNCTION public.admin_adjust_balance(uuid,numeric,text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.admin_adjust_balance(uuid,numeric,text) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.admin_credit_user(uuid,numeric,text) FROM public, anon, authenticated;