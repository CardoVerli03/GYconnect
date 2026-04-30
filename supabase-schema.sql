-- ============================================================
-- GYconnect Database Schema for Supabase
-- ============================================================
-- Execute this SQL in the Supabase Dashboard SQL Editor
-- or via direct PostgreSQL connection
-- ============================================================

-- Drop existing tables if they exist (for clean setup)
DROP TABLE IF EXISTS public.app_settings CASCADE;
DROP TABLE IF EXISTS public.admin_logs CASCADE;
DROP TABLE IF EXISTS public.daily_vibes CASCADE;
DROP TABLE IF EXISTS public.payments CASCADE;
DROP TABLE IF EXISTS public.reports CASCADE;
DROP TABLE IF EXISTS public.blocks CASCADE;
DROP TABLE IF EXISTS public.group_messages CASCADE;
DROP TABLE IF EXISTS public.group_members CASCADE;
DROP TABLE IF EXISTS public.groups CASCADE;
DROP TABLE IF EXISTS public.messages CASCADE;
DROP TABLE IF EXISTS public.chat_members CASCADE;
DROP TABLE IF EXISTS public.chats CASCADE;
DROP TABLE IF EXISTS public.matches CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;
DROP TABLE IF EXISTS public.cities CASCADE;
DROP TABLE IF EXISTS public.countries CASCADE;

-- ============================================================
-- 1. COUNTRIES
-- ============================================================
CREATE TABLE public.countries (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  flag TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- 2. CITIES
-- ============================================================
CREATE TABLE public.cities (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  country_code TEXT NOT NULL REFERENCES public.countries(code) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_cities_country_code ON public.cities(country_code);

-- ============================================================
-- 3. PROFILES
-- ============================================================
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY,
  telegram_id TEXT UNIQUE NOT NULL,
  username TEXT,
  first_name TEXT,
  age INTEGER,
  country_code TEXT REFERENCES public.countries(code) ON DELETE SET NULL,
  city_id UUID REFERENCES public.cities(id) ON DELETE SET NULL,
  city_name TEXT,
  country_name TEXT,
  position TEXT,
  looking_for TEXT,
  vibes JSONB DEFAULT '[]'::jsonb,
  bio TEXT,
  mood_status TEXT,
  profile_tags JSONB DEFAULT '[]'::jsonb,
  is_profile_complete BOOLEAN DEFAULT false,
  is_banned BOOLEAN DEFAULT false,
  ban_reason TEXT,
  report_count INTEGER DEFAULT 0,
  subscription_plan TEXT DEFAULT 'free',
  subscription_expiry TIMESTAMPTZ,
  profile_views INTEGER DEFAULT 0,
  streak INTEGER DEFAULT 0,
  last_active TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  photos_sent_today INTEGER DEFAULT 0,
  photos_reset_at DATE,
  is_gold_promo BOOLEAN DEFAULT false
);

CREATE INDEX idx_profiles_telegram_id ON public.profiles(telegram_id);
CREATE INDEX idx_profiles_country_code ON public.profiles(country_code);
CREATE INDEX idx_profiles_city_id ON public.profiles(city_id);
CREATE INDEX idx_profiles_subscription_plan ON public.profiles(subscription_plan);
CREATE INDEX idx_profiles_is_banned ON public.profiles(is_banned);
CREATE INDEX idx_profiles_last_active ON public.profiles(last_active);

-- ============================================================
-- 4. MATCHES
-- ============================================================
CREATE TABLE public.matches (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  from_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  to_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  is_super_like BOOLEAN DEFAULT false,
  is_matched BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(from_user_id, to_user_id)
);

CREATE INDEX idx_matches_from_user ON public.matches(from_user_id);
CREATE INDEX idx_matches_to_user ON public.matches(to_user_id);
CREATE INDEX idx_matches_is_matched ON public.matches(is_matched);

-- ============================================================
-- 5. CHATS
-- ============================================================
CREATE TABLE public.chats (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- 6. CHAT MEMBERS
-- ============================================================
CREATE TABLE public.chat_members (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  chat_id UUID NOT NULL REFERENCES public.chats(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  joined_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(chat_id, user_id)
);

CREATE INDEX idx_chat_members_chat_id ON public.chat_members(chat_id);
CREATE INDEX idx_chat_members_user_id ON public.chat_members(user_id);

-- ============================================================
-- 7. MESSAGES
-- ============================================================
CREATE TABLE public.messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  chat_id UUID NOT NULL REFERENCES public.chats(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL DEFAULT '',
  message_type TEXT DEFAULT 'text',
  photo_url TEXT,
  is_read BOOLEAN DEFAULT false,
  expires_in INTEGER DEFAULT 604800,
  expires_at TIMESTAMPTZ,
  photo_expires_at TIMESTAMPTZ,
  photo_viewed BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_messages_chat_id ON public.messages(chat_id, created_at);
CREATE INDEX idx_messages_sender_id ON public.messages(sender_id);
CREATE INDEX idx_messages_expires_at ON public.messages(expires_at);

-- ============================================================
-- 8. GROUPS
-- ============================================================
CREATE TABLE public.groups (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  country_code TEXT REFERENCES public.countries(code) ON DELETE SET NULL,
  is_default BOOLEAN DEFAULT false,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  tags JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_groups_country_code ON public.groups(country_code);
CREATE INDEX idx_groups_is_default ON public.groups(is_default);

-- ============================================================
-- 9. GROUP MEMBERS
-- ============================================================
CREATE TABLE public.group_members (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  group_id UUID NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role TEXT DEFAULT 'member',
  joined_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(group_id, user_id)
);

CREATE INDEX idx_group_members_group_id ON public.group_members(group_id);
CREATE INDEX idx_group_members_user_id ON public.group_members(user_id);

-- ============================================================
-- 10. GROUP MESSAGES
-- ============================================================
CREATE TABLE public.group_messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  group_id UUID NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL DEFAULT '',
  expires_in INTEGER DEFAULT 604800,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_group_messages_group_id ON public.group_messages(group_id, created_at);
CREATE INDEX idx_group_messages_sender_id ON public.group_messages(sender_id);

-- ============================================================
-- 11. BLOCKS
-- ============================================================
CREATE TABLE public.blocks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  blocker_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  blocked_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(blocker_id, blocked_id)
);

CREATE INDEX idx_blocks_blocker_id ON public.blocks(blocker_id);
CREATE INDEX idx_blocks_blocked_id ON public.blocks(blocked_id);

-- ============================================================
-- 12. REPORTS
-- ============================================================
CREATE TABLE public.reports (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  reporter_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reported_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_reports_reported_id ON public.reports(reported_id);
CREATE INDEX idx_reports_reporter_id ON public.reports(reporter_id);

-- ============================================================
-- 13. PAYMENTS
-- ============================================================
CREATE TABLE public.payments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  tx_id TEXT UNIQUE NOT NULL,
  chain TEXT NOT NULL,
  amount FLOAT NOT NULL,
  currency TEXT NOT NULL,
  plan TEXT NOT NULL,
  is_verified BOOLEAN DEFAULT false,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_payments_user_id ON public.payments(user_id);
CREATE INDEX idx_payments_tx_id ON public.payments(tx_id);
CREATE INDEX idx_payments_is_verified ON public.payments(is_verified);

-- ============================================================
-- 14. DAILY VIBES
-- ============================================================
CREATE TABLE public.daily_vibes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX idx_daily_vibes_user_id ON public.daily_vibes(user_id, created_at);
CREATE INDEX idx_daily_vibes_expires_at ON public.daily_vibes(expires_at);

-- ============================================================
-- 15. ADMIN LOGS
-- ============================================================
CREATE TABLE public.admin_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  admin_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  target_id UUID,
  details TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_admin_logs_admin_id ON public.admin_logs(admin_id);
CREATE INDEX idx_admin_logs_created_at ON public.admin_logs(created_at);

-- ============================================================
-- 16. APP SETTINGS
-- ============================================================
CREATE TABLE public.app_settings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  key TEXT UNIQUE NOT NULL,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- ENABLE ROW LEVEL SECURITY ON ALL TABLES
-- ============================================================
ALTER TABLE public.countries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_vibes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- RLS POLICIES - Countries (readable by all)
-- ============================================================
CREATE POLICY "Countries are readable by everyone"
  ON public.countries FOR SELECT
  USING (true);

-- ============================================================
-- RLS POLICIES - Cities (readable by all)
-- ============================================================
CREATE POLICY "Cities are readable by everyone"
  ON public.cities FOR SELECT
  USING (true);

-- ============================================================
-- RLS POLICIES - Profiles
-- ============================================================
CREATE POLICY "Profiles are readable by everyone"
  ON public.profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- ============================================================
-- RLS POLICIES - Matches
-- ============================================================
CREATE POLICY "Users can view their own matches"
  ON public.matches FOR SELECT
  USING (auth.uid() = from_user_id OR auth.uid() = to_user_id);

CREATE POLICY "Users can create matches"
  ON public.matches FOR INSERT
  WITH CHECK (auth.uid() = from_user_id);

CREATE POLICY "Users can update their own matches"
  ON public.matches FOR UPDATE
  USING (auth.uid() = from_user_id OR auth.uid() = to_user_id);

-- ============================================================
-- RLS POLICIES - Chats
-- ============================================================
CREATE POLICY "Users can view their own chats"
  ON public.chats FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.chat_members
    WHERE chat_members.chat_id = chats.id
    AND chat_members.user_id = auth.uid()
  ));

CREATE POLICY "Users can create chats"
  ON public.chats FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Users can update their own chats"
  ON public.chats FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM public.chat_members
    WHERE chat_members.chat_id = chats.id
    AND chat_members.user_id = auth.uid()
  ));

-- ============================================================
-- RLS POLICIES - Chat Members
-- ============================================================
CREATE POLICY "Users can view chat members of their chats"
  ON public.chat_members FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.chat_members cm
    WHERE cm.chat_id = chat_members.chat_id
    AND cm.user_id = auth.uid()
  ));

CREATE POLICY "Users can add chat members"
  ON public.chat_members FOR INSERT
  WITH CHECK (true);

-- ============================================================
-- RLS POLICIES - Messages
-- ============================================================
CREATE POLICY "Users can view messages in their chats"
  ON public.messages FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.chat_members
    WHERE chat_members.chat_id = messages.chat_id
    AND chat_members.user_id = auth.uid()
  ));

CREATE POLICY "Users can send messages in their chats"
  ON public.messages FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.chat_members
    WHERE chat_members.chat_id = messages.chat_id
    AND chat_members.user_id = auth.uid()
  ));

CREATE POLICY "Users can update messages in their chats"
  ON public.messages FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM public.chat_members
    WHERE chat_members.chat_id = messages.chat_id
    AND chat_members.user_id = auth.uid()
  ));

-- ============================================================
-- RLS POLICIES - Groups
-- ============================================================
CREATE POLICY "Groups are readable by everyone"
  ON public.groups FOR SELECT
  USING (true);

CREATE POLICY "Users can create groups"
  ON public.groups FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Group creators can update groups"
  ON public.groups FOR UPDATE
  USING (auth.uid() = created_by);

-- ============================================================
-- RLS POLICIES - Group Members
-- ============================================================
CREATE POLICY "Group members are readable by everyone"
  ON public.group_members FOR SELECT
  USING (true);

CREATE POLICY "Users can join groups"
  ON public.group_members FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can leave groups"
  ON public.group_members FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================
-- RLS POLICIES - Group Messages
-- ============================================================
CREATE POLICY "Group members can view group messages"
  ON public.group_messages FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.group_members
    WHERE group_members.group_id = group_messages.group_id
    AND group_members.user_id = auth.uid()
  ));

CREATE POLICY "Group members can send messages"
  ON public.group_messages FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.group_members
    WHERE group_members.group_id = group_messages.group_id
    AND group_members.user_id = auth.uid()
  ));

-- ============================================================
-- RLS POLICIES - Blocks
-- ============================================================
CREATE POLICY "Users can view their own blocks"
  ON public.blocks FOR SELECT
  USING (auth.uid() = blocker_id OR auth.uid() = blocked_id);

CREATE POLICY "Users can block others"
  ON public.blocks FOR INSERT
  WITH CHECK (auth.uid() = blocker_id);

CREATE POLICY "Users can unblock"
  ON public.blocks FOR DELETE
  USING (auth.uid() = blocker_id);

-- ============================================================
-- RLS POLICIES - Reports
-- ============================================================
CREATE POLICY "Users can create reports"
  ON public.reports FOR INSERT
  WITH CHECK (auth.uid() = reporter_id);

-- ============================================================
-- RLS POLICIES - Payments
-- ============================================================
CREATE POLICY "Users can view their own payments"
  ON public.payments FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create payments"
  ON public.payments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ============================================================
-- RLS POLICIES - Daily Vibes
-- ============================================================
CREATE POLICY "Users can view their own daily vibes"
  ON public.daily_vibes FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create daily vibes"
  ON public.daily_vibes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ============================================================
-- RLS POLICIES - Admin Logs (service role only)
-- ============================================================
-- Admin logs are only accessible via service role key

-- ============================================================
-- RLS POLICIES - App Settings (readable by all)
-- ============================================================
CREATE POLICY "App settings are readable by everyone"
  ON public.app_settings FOR SELECT
  USING (true);

-- ============================================================
-- HELPER FUNCTIONS
-- ============================================================

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_chats_updated_at
  BEFORE UPDATE ON public.chats
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_groups_updated_at
  BEFORE UPDATE ON public.groups
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_app_settings_updated_at
  BEFORE UPDATE ON public.app_settings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- Function to auto-set expires_at on messages
CREATE OR REPLACE FUNCTION public.set_message_expires_at()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.expires_at IS NULL AND NEW.expires_in IS NOT NULL THEN
    NEW.expires_at = NEW.created_at + (NEW.expires_in || ' seconds')::INTERVAL;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_set_message_expires_at
  BEFORE INSERT ON public.messages
  FOR EACH ROW EXECUTE FUNCTION public.set_message_expires_at();

-- Function to auto-set expires_at on group messages
CREATE OR REPLACE FUNCTION public.set_group_message_expires_at()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.expires_at IS NULL AND NEW.expires_in IS NOT NULL THEN
    NEW.expires_at = NEW.created_at + (NEW.expires_in || ' seconds')::INTERVAL;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_set_group_message_expires_at
  BEFORE INSERT ON public.group_messages
  FOR EACH ROW EXECUTE FUNCTION public.set_group_message_expires_at();

-- ============================================================
-- SEED DATA - Countries
-- ============================================================
INSERT INTO public.countries (code, name, flag) VALUES
  ('TZ', 'Tanzania', '🇹🇿'),
  ('KE', 'Kenya', '🇰🇪'),
  ('ZA', 'South Africa', '🇿🇦'),
  ('NG', 'Nigeria', '🇳🇬'),
  ('IN', 'India', '🇮🇳'),
  ('PH', 'Philippines', '🇵🇭');

-- ============================================================
-- SEED DATA - Cities (at least 7 per country)
-- ============================================================

-- Tanzania cities
INSERT INTO public.cities (name, country_code) VALUES
  ('Dar es Salaam', 'TZ'),
  ('Dodoma', 'TZ'),
  ('Arusha', 'TZ'),
  ('Mwanza', 'TZ'),
  ('Zanzibar', 'TZ'),
  ('Tanga', 'TZ'),
  ('Mbeya', 'TZ'),
  ('Morogoro', 'TZ'),
  ('Moshi', 'TZ'),
  ('Kilimanjaro', 'TZ');

-- Kenya cities
INSERT INTO public.cities (name, country_code) VALUES
  ('Nairobi', 'KE'),
  ('Mombasa', 'KE'),
  ('Kisumu', 'KE'),
  ('Nakuru', 'KE'),
  ('Eldoret', 'KE'),
  ('Malindi', 'KE'),
  ('Thika', 'KE'),
  ('Nyeri', 'KE'),
  ('Nanyuki', 'KE'),
  ('Diani', 'KE');

-- South Africa cities
INSERT INTO public.cities (name, country_code) VALUES
  ('Johannesburg', 'ZA'),
  ('Cape Town', 'ZA'),
  ('Durban', 'ZA'),
  ('Pretoria', 'ZA'),
  ('Port Elizabeth', 'ZA'),
  ('Stellenbosch', 'ZA'),
  ('Bloemfontein', 'ZA'),
  ('Sandton', 'ZA'),
  ('Centurion', 'ZA'),
  ('Soweto', 'ZA');

-- Nigeria cities
INSERT INTO public.cities (name, country_code) VALUES
  ('Lagos', 'NG'),
  ('Abuja', 'NG'),
  ('Port Harcourt', 'NG'),
  ('Ibadan', 'NG'),
  ('Benin City', 'NG'),
  ('Kano', 'NG'),
  ('Enugu', 'NG'),
  ('Calabar', 'NG'),
  ('Abeokuta', 'NG'),
  ('Warri', 'NG');

-- India cities
INSERT INTO public.cities (name, country_code) VALUES
  ('Mumbai', 'IN'),
  ('Delhi', 'IN'),
  ('Bangalore', 'IN'),
  ('Chennai', 'IN'),
  ('Hyderabad', 'IN'),
  ('Kolkata', 'IN'),
  ('Pune', 'IN'),
  ('Goa', 'IN'),
  ('Jaipur', 'IN'),
  ('Ahmedabad', 'IN');

-- Philippines cities
INSERT INTO public.cities (name, country_code) VALUES
  ('Manila', 'PH'),
  ('Cebu City', 'PH'),
  ('Davao', 'PH'),
  ('Quezon City', 'PH'),
  ('Baguio', 'PH'),
  ('Iloilo City', 'PH'),
  ('Cagayan de Oro', 'PH'),
  ('Makati', 'PH'),
  ('Boracay', 'PH'),
  ('Taguig', 'PH');

-- ============================================================
-- SEED DATA - Default Community Groups
-- ============================================================
INSERT INTO public.groups (name, description, country_code, is_default, tags) VALUES
  ('Tanzania Community', 'Connect with people across Tanzania 🇹🇿', 'TZ', true, '["community","tanzania","social"]'::jsonb),
  ('Kenya Community', 'Connect with people across Kenya 🇰🇪', 'KE', true, '["community","kenya","social"]'::jsonb),
  ('South Africa Community', 'Connect with people across South Africa 🇿🇦', 'ZA', true, '["community","south africa","social"]'::jsonb),
  ('Nigeria Community', 'Connect with people across Nigeria 🇳🇬', 'NG', true, '["community","nigeria","social"]'::jsonb),
  ('India Community', 'Connect with people across India 🇮🇳', 'IN', true, '["community","india","social"]'::jsonb),
  ('Philippines Community', 'Connect with people across the Philippines 🇵🇭', 'PH', true, '["community","philippines","social"]'::jsonb);

-- ============================================================
-- SEED DATA - App Settings
-- ============================================================
INSERT INTO public.app_settings (key, value) VALUES
  ('grant_all_gold', 'true'::jsonb);

-- ============================================================
-- GRANT PERMISSIONS for service role and anon access
-- ============================================================

-- Grant anon access to read countries and cities
GRANT SELECT ON public.countries TO anon, authenticated;
GRANT SELECT ON public.cities TO anon, authenticated;

-- Grant authenticated users access to profiles
GRANT SELECT ON public.profiles TO anon, authenticated;
GRANT INSERT, UPDATE ON public.profiles TO authenticated;

-- Grant authenticated users access to matches
GRANT SELECT, INSERT, UPDATE ON public.matches TO authenticated;

-- Grant authenticated users access to chats
GRANT SELECT, INSERT, UPDATE ON public.chats TO authenticated;
GRANT SELECT, INSERT ON public.chat_members TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.messages TO authenticated;

-- Grant authenticated users access to groups
GRANT SELECT ON public.groups TO anon, authenticated;
GRANT INSERT, UPDATE ON public.groups TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.group_members TO authenticated;
GRANT SELECT, INSERT ON public.group_messages TO authenticated;

-- Grant authenticated users access to blocks
GRANT SELECT, INSERT, DELETE ON public.blocks TO authenticated;

-- Grant authenticated users access to reports
GRANT INSERT ON public.reports TO authenticated;

-- Grant authenticated users access to payments
GRANT SELECT, INSERT ON public.payments TO authenticated;

-- Grant authenticated users access to daily vibes
GRANT SELECT, INSERT ON public.daily_vibes TO authenticated;

-- Grant authenticated users access to app settings (read only)
GRANT SELECT ON public.app_settings TO anon, authenticated;

-- Service role has full access (already the default for service_role)

-- ============================================================
-- ADDITIONAL UTILITY VIEWS
-- ============================================================

-- View for discovering profiles (excludes banned users)
CREATE OR REPLACE VIEW public.discoverable_profiles AS
SELECT
  id, telegram_id, username, first_name, age,
  country_code, city_id, city_name, country_name,
  position, looking_for, vibes, bio, mood_status,
  profile_tags, subscription_plan, streak, last_active,
  created_at
FROM public.profiles
WHERE is_banned = false
  AND is_profile_complete = true;

-- ============================================================
-- SCHEMA COMPLETE
-- ============================================================
