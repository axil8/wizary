-- M7: teacher pack checkout.
-- The teacher must be able to see their PINs again after paying, so each PIN also keeps an
-- AES-GCM encrypted copy (key derived from PIN_PEPPER). Lookups still use code_hash only.
ALTER TABLE pin ADD COLUMN code_enc TEXT;
