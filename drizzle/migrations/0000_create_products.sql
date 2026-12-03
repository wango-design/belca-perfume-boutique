CREATE TABLE public.products (
  id integer PRIMARY KEY,
  brand text NOT NULL,
  name text NOT NULL,
  size_ml integer,
  category text NOT NULL DEFAULT 'Perfume',
  brand_type text NOT NULL DEFAULT 'Designer',
  price_aed numeric(10,2),
  sale_price_aed numeric(10,2),
  image_url text,
  gender text CHECK (gender IN ('Men','Women','Unisex')),
  is_best_seller boolean NOT NULL DEFAULT false,
  is_new_arrival boolean NOT NULL DEFAULT false,
  is_trending boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.products TO anon, authenticated;
GRANT ALL ON public.products TO service_role;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view products" ON public.products FOR SELECT TO anon, authenticated USING (true);
CREATE INDEX products_brand_idx ON public.products (brand);