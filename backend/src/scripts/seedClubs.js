import 'dotenv/config';
import { supabaseAdmin, isSupabaseConfigured } from '../config/supabase.js';

const SAMPLE_CLUBS = [
  {
    name: 'Yazılım ve Yapay Zeka Kulübü',
    description:
      'Haftalık kodlama atölyeleri, açık kaynak projeleri ve yapay zeka seminerleri düzenleyen öğrenci topluluğu.',
    activity_areas: ['Web Geliştirme', 'Yapay Zeka', 'Açık Kaynak'],
    is_active: true,
  },
  {
    name: 'Robotik ve Otomasyon Kulübü',
    description:
      'Gömülü sistemler, otonom araçlar ve ulusal robotik yarışmaları için takım çalışmaları yürüten mühendislik kulübü.',
    activity_areas: ['Gömülü Sistemler', 'IoT', 'Donanım'],
    is_active: true,
  },
  {
    name: 'Fotoğrafçılık ve Görsel Sanatlar Kulübü',
    description:
      'Kampüs içi fotoğraf yürüyüşleri, dönem sonu sergileri ve temel görsel tasarım eğitimleri düzenler.',
    activity_areas: ['Fotoğrafçılık', 'Sergi', 'Tasarım'],
    is_active: true,
  },
  {
    name: 'Girişimcilik ve Kariyer Kulübü',
    description:
      'Sektör profesyonelleriyle söyleşiler, CV atölyeleri ve öğrenci girişimcilik etkinlikleri organize eder.',
    activity_areas: ['Girişimcilik', 'Kariyer', 'Mentorluk'],
    is_active: true,
  },
  {
    name: 'Doğa Sporları ve Gezi Kulübü',
    description:
      'Hafta sonu doğa yürüyüşleri, sürdürülebilir çevre etkinlikleri ve kamp organizasyonları gerçekleştirir.',
    activity_areas: ['Trekking', 'Kampçılık', 'Çevre'],
    is_active: true,
  },
];

async function seedClubs() {
  if (!isSupabaseConfigured() || !supabaseAdmin) {
    console.error('Supabase admin credentials are missing in backend/.env');
    process.exit(1);
  }

  const { data, error } = await supabaseAdmin
    .from('clubs')
    .upsert(SAMPLE_CLUBS, { onConflict: 'name', ignoreDuplicates: true })
    .select('id, name');

  if (error) {
    console.error('Failed to seed sample clubs:', error.message);
    process.exit(1);
  }

  console.log(`Seeded / verified sample clubs (${data?.length ?? 0} inserted this run).`);

  const { count } = await supabaseAdmin
    .from('clubs')
    .select('*', { count: 'exact', head: true });
  console.log(`Total clubs in Supabase: ${count ?? 0}`);
}

seedClubs();
