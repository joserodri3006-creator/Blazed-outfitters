-- Run this in Supabase Dashboard → SQL Editor
-- Creates the abandoned_carts table for cart abandonment tracking

CREATE TABLE IF NOT EXISTS abandoned_carts (
  id            uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  email         text NOT NULL,
  cart_items    jsonb NOT NULL,
  cart_total    numeric(10,2),
  coupon_code   text,
  email_sent    boolean DEFAULT false,
  email_sent_at timestamptz,
  recovered     boolean DEFAULT false,
  recovered_at  timestamptz,
  created_at    timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS abandoned_carts_email_idx
  ON abandoned_carts(email);

CREATE INDEX IF NOT EXISTS abandoned_carts_unrecovered_idx
  ON abandoned_carts(recovered, created_at)
  WHERE recovered = false;
