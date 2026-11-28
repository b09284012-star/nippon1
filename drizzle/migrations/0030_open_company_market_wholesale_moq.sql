ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS min_order_qty integer NOT NULL DEFAULT 1;
ALTER TABLE public.listings ADD CONSTRAINT listings_min_order_qty_positive CHECK (min_order_qty >= 1);

CREATE OR REPLACE FUNCTION public.can_shop_companies()
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$ SELECT auth.uid() IS NOT NULL AND public.community_account_active(); $$;

CREATE OR REPLACE FUNCTION public.prepare_company_conversation()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$ BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.listings WHERE id=NEW.listing_id AND seller_id=NEW.seller_id) THEN RAISE EXCEPTION 'INVALID_LISTING_SELLER'; END IF;
 NEW.company_trade:=EXISTS(SELECT 1 FROM public.profiles s JOIN public.company_settings cfg ON cfg.user_id=s.id WHERE s.id=NEW.seller_id AND s.is_company AND s.is_verified_seller);
 IF EXISTS(SELECT 1 FROM public.profiles WHERE id=NEW.seller_id AND is_company) AND NOT NEW.company_trade AND auth.uid() IS NOT NULL AND NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'العرض غير متاح'; END IF;
 RETURN NEW; END $$;

DROP FUNCTION IF EXISTS public.company_market_listings();
CREATE FUNCTION public.company_market_listings()
 RETURNS TABLE(id uuid, seller_id uuid, title text, brand text, model text, hashrate text, power_watts integer, condition text, price_usd numeric, warranty_months integer, location text, images text[], status text, min_order_qty integer)
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$ SELECT l.id,l.seller_id,l.title,l.brand,l.model,l.hashrate,l.power_watts,l.condition,l.price_usd,l.warranty_months,l.location,l.images,l.status::text,l.min_order_qty FROM public.listings l JOIN public.profiles p ON p.id=l.seller_id JOIN public.company_settings s ON s.user_id=p.id WHERE public.can_shop_companies() AND p.is_company AND p.is_verified_seller AND l.status='active' ORDER BY l.created_at DESC; $$;
REVOKE ALL ON FUNCTION public.company_market_listings() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.company_market_listings() TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.create_escrow_order(_listing_id uuid, _shipping_address text, _quantity integer DEFAULT 1)
 RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE _l public.listings%ROWTYPE; _uid uuid:=auth.uid(); _fee numeric; _order uuid; _bal numeric; _qty integer; _total numeric; _company boolean; _verified boolean; _rate numeric:=5;
BEGIN
 IF _uid IS NULL OR NOT public.community_account_active() THEN RAISE EXCEPTION 'غير مصرح'; END IF;
 _qty:=GREATEST(COALESCE(_quantity,1),1);
 SELECT * INTO _l FROM public.listings WHERE id=_listing_id FOR UPDATE;
 IF NOT FOUND OR _l.status<>'active' THEN RAISE EXCEPTION 'العرض غير متاح'; END IF;
 IF _l.seller_id=_uid THEN RAISE EXCEPTION 'لا يمكنك شراء عرضك'; END IF;
 SELECT is_company,is_verified_seller INTO _company,_verified FROM public.profiles WHERE id=_l.seller_id;
 IF _company THEN
   IF NOT public.can_shop_companies() THEN RAISE EXCEPTION 'غير مصرح'; END IF;
   IF NOT _verified THEN RAISE EXCEPTION 'العرض غير متاح'; END IF;
   IF _qty < _l.min_order_qty THEN RAISE EXCEPTION 'MIN_ORDER_QTY:%', _l.min_order_qty; END IF;
   SELECT fee_percent INTO _rate FROM public.company_settings WHERE user_id=_l.seller_id;
   IF _rate IS NULL THEN RAISE EXCEPTION 'CONFIGURE_COMPANY_FEE_FIRST'; END IF;
 END IF;
 IF _l.availability='in_stock' AND _qty>_l.quantity THEN RAISE EXCEPTION 'الكمية المطلوبة غير متوفرة'; END IF;
 _total:=_l.price_usd*_qty;
 SELECT balance INTO _bal FROM public.wallets WHERE user_id=_uid FOR UPDATE;
 IF _bal IS NULL OR _bal<_total THEN RAISE EXCEPTION 'الرصيد غير كافٍ'; END IF;
 _fee:=round(_total*_rate/100,2);
 UPDATE public.wallets SET balance=balance-_total,held=held+_total,updated_at=now() WHERE user_id=_uid;
 INSERT INTO public.orders(listing_id,buyer_id,seller_id,amount,fee,status,shipping_address,quantity) VALUES(_listing_id,_uid,_l.seller_id,_total,_fee,'escrow_held',_shipping_address,_qty) RETURNING id INTO _order;
 INSERT INTO public.wallet_transactions(user_id,type,amount,reference) VALUES(_uid,'escrow_hold',-_total,_order::text);
 IF _l.availability='in_stock' THEN UPDATE public.listings SET quantity=quantity-_qty,status=CASE WHEN quantity-_qty<=0 THEN 'sold' ELSE status END WHERE id=_listing_id; END IF;
 RETURN _order;
END $function$;