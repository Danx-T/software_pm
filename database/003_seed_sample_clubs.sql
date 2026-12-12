-- ============================================================================
-- ClubHub (CLUBHUB-001) — Sample Campus Clubs Seed Data
-- WBS 4.1.1 — Commit #22 (Lead: MT)
-- Idempotent seed script for staging/demo testing and Turkish UTF-8 checks.
-- ============================================================================

INSERT INTO public.clubs (name, description, activity_areas, is_active)
VALUES
  (
    'Yazılım ve Yapay Zeka Kulübü',
    'Haftalık kodlama atölyeleri, açık kaynak projeleri ve yapay zeka seminerleri düzenleyen öğrenci topluluğu.',
    ARRAY['Web Geliştirme', 'Yapay Zeka', 'Açık Kaynak'],
    TRUE
  ),
  (
    'Robotik ve Otomasyon Kulübü',
    'Gömülü sistemler, otonom araçlar ve ulusal robotik yarışmaları için takım çalışmaları yürüten mühendislik kulübü.',
    ARRAY['Gömülü Sistemler', 'IoT', 'Donanım'],
    TRUE
  ),
  (
    'Fotoğrafçılık ve Görsel Sanatlar Kulübü',
    'Kampüs içi fotoğraf yürüyüşleri, dönem sonu sergileri ve temel görsel tasarım eğitimleri düzenler.',
    ARRAY['Fotoğrafçılık', 'Sergi', 'Tasarım'],
    TRUE
  ),
  (
    'Girişimcilik ve Kariyer Kulübü',
    'Sektör profesyonelleriyle söyleşiler, CV atölyeleri ve öğrenci girişimcilik etkinlikleri organize eder.',
    ARRAY['Girişimcilik', 'Kariyer', 'Mentorluk'],
    TRUE
  ),
  (
    'Doğa Sporları ve Gezi Kulübü',
    'Hafta sonu doğa yürüyüşleri, sürdürülebilir çevre etkinlikleri ve kamp organizasyonları gerçekleştirir.',
    ARRAY['Trekking', 'Kampçılık', 'Çevre'],
    TRUE
  )
ON CONFLICT (name) DO NOTHING;
