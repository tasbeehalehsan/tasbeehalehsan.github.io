import type { MethodId } from './methods';

/** Bundled place list so the app can pick a location with no internet and no outside service. Draft names: native review needed. */
export interface City {
  id: string; en: string; ar: string; ur: string; country: string;
  lat: number; lon: number; tz: string; method: MethodId; hanafi?: boolean;
}

const c = (id: string, en: string, ar: string, ur: string, country: string, lat: number, lon: number, tz: string, method: MethodId, hanafi = false): City =>
  ({ id, en, ar, ur, country, lat, lon, tz, method, hanafi });

export const CITIES: City[] = [
  // Gulf
  c('dubai', 'Dubai', 'دبي', 'دبئی', 'UAE', 25.2048, 55.2708, 'Asia/Dubai', 'dubai'),
  c('abudhabi', 'Abu Dhabi', 'أبوظبي', 'ابوظہبی', 'UAE', 24.4539, 54.3773, 'Asia/Dubai', 'dubai'),
  c('sharjah', 'Sharjah', 'الشارقة', 'شارجہ', 'UAE', 25.3463, 55.4209, 'Asia/Dubai', 'dubai'),
  c('ajman', 'Ajman', 'عجمان', 'عجمان', 'UAE', 25.4052, 55.5136, 'Asia/Dubai', 'dubai'),
  c('rak', 'Ras Al Khaimah', 'رأس الخيمة', 'راس الخیمہ', 'UAE', 25.7895, 55.9432, 'Asia/Dubai', 'dubai'),
  c('fujairah', 'Fujairah', 'الفجيرة', 'فجیرہ', 'UAE', 25.1288, 56.3265, 'Asia/Dubai', 'dubai'),
  c('alain', 'Al Ain', 'العين', 'العین', 'UAE', 24.2075, 55.7447, 'Asia/Dubai', 'dubai'),
  c('makkah', 'Makkah', 'مكة المكرمة', 'مکہ مکرمہ', 'Saudi Arabia', 21.3891, 39.8579, 'Asia/Riyadh', 'ummalqura'),
  c('madinah', 'Madinah', 'المدينة المنورة', 'مدینہ منورہ', 'Saudi Arabia', 24.4686, 39.6142, 'Asia/Riyadh', 'ummalqura'),
  c('riyadh', 'Riyadh', 'الرياض', 'ریاض', 'Saudi Arabia', 24.7136, 46.6753, 'Asia/Riyadh', 'ummalqura'),
  c('jeddah', 'Jeddah', 'جدة', 'جدہ', 'Saudi Arabia', 21.4858, 39.1925, 'Asia/Riyadh', 'ummalqura'),
  c('dammam', 'Dammam', 'الدمام', 'دمام', 'Saudi Arabia', 26.4207, 50.0888, 'Asia/Riyadh', 'ummalqura'),
  c('doha', 'Doha', 'الدوحة', 'دوحہ', 'Qatar', 25.2854, 51.531, 'Asia/Qatar', 'qatar'),
  c('kuwait', 'Kuwait City', 'مدينة الكويت', 'کویت سٹی', 'Kuwait', 29.3759, 47.9774, 'Asia/Kuwait', 'kuwait'),
  c('manama', 'Manama', 'المنامة', 'منامہ', 'Bahrain', 26.2285, 50.586, 'Asia/Bahrain', 'ummalqura'),
  c('muscat', 'Muscat', 'مسقط', 'مسقط', 'Oman', 23.588, 58.3829, 'Asia/Muscat', 'ummalqura'),
  // Levant, Iraq, Yemen
  c('amman', 'Amman', 'عمّان', 'عمان', 'Jordan', 31.9454, 35.9284, 'Asia/Amman', 'mwl'),
  c('beirut', 'Beirut', 'بيروت', 'بیروت', 'Lebanon', 33.8938, 35.5018, 'Asia/Beirut', 'mwl'),
  c('damascus', 'Damascus', 'دمشق', 'دمشق', 'Syria', 33.5138, 36.2765, 'Asia/Damascus', 'mwl'),
  c('baghdad', 'Baghdad', 'بغداد', 'بغداد', 'Iraq', 33.3152, 44.3661, 'Asia/Baghdad', 'mwl'),
  c('jerusalem', 'Jerusalem', 'القدس', 'بیت المقدس', 'Palestine', 31.7683, 35.2137, 'Asia/Jerusalem', 'mwl'),
  c('sanaa', 'Sanaa', 'صنعاء', 'صنعا', 'Yemen', 15.3694, 44.191, 'Asia/Aden', 'ummalqura'),
  // Turkey
  c('istanbul', 'Istanbul', 'إسطنبول', 'استنبول', 'Türkiye', 41.0082, 28.9784, 'Europe/Istanbul', 'turkey'),
  c('ankara', 'Ankara', 'أنقرة', 'انقرہ', 'Türkiye', 39.9334, 32.8597, 'Europe/Istanbul', 'turkey'),
  // North Africa
  c('cairo', 'Cairo', 'القاهرة', 'قاہرہ', 'Egypt', 30.0444, 31.2357, 'Africa/Cairo', 'egyptian'),
  c('alexandria', 'Alexandria', 'الإسكندرية', 'اسکندریہ', 'Egypt', 31.2001, 29.9187, 'Africa/Cairo', 'egyptian'),
  c('khartoum', 'Khartoum', 'الخرطوم', 'خرطوم', 'Sudan', 15.5007, 32.5599, 'Africa/Khartoum', 'egyptian'),
  c('tripoli', 'Tripoli', 'طرابلس', 'طرابلس', 'Libya', 32.8872, 13.1913, 'Africa/Tripoli', 'egyptian'),
  c('tunis', 'Tunis', 'تونس', 'تیونس', 'Tunisia', 36.8065, 10.1815, 'Africa/Tunis', 'mwl'),
  c('algiers', 'Algiers', 'الجزائر', 'الجزائر', 'Algeria', 36.7538, 3.0588, 'Africa/Algiers', 'mwl'),
  c('rabat', 'Rabat', 'الرباط', 'رباط', 'Morocco', 34.0209, -6.8416, 'Africa/Casablanca', 'mwl'),
  c('casablanca', 'Casablanca', 'الدار البيضاء', 'کاسابلانکا', 'Morocco', 33.5731, -7.5898, 'Africa/Casablanca', 'mwl'),
  c('marrakesh', 'Marrakesh', 'مراكش', 'مراکش', 'Morocco', 31.6295, -7.9811, 'Africa/Casablanca', 'mwl'),
  // Pakistan
  c('karachi', 'Karachi', 'كراتشي', 'کراچی', 'Pakistan', 24.8607, 67.0011, 'Asia/Karachi', 'karachi', true),
  c('lahore', 'Lahore', 'لاهور', 'لاہور', 'Pakistan', 31.5204, 74.3587, 'Asia/Karachi', 'karachi', true),
  c('islamabad', 'Islamabad', 'إسلام آباد', 'اسلام آباد', 'Pakistan', 33.6844, 73.0479, 'Asia/Karachi', 'karachi', true),
  c('rawalpindi', 'Rawalpindi', 'راولبندي', 'راولپنڈی', 'Pakistan', 33.5651, 73.0169, 'Asia/Karachi', 'karachi', true),
  c('faisalabad', 'Faisalabad', 'فيصل آباد', 'فیصل آباد', 'Pakistan', 31.4504, 73.135, 'Asia/Karachi', 'karachi', true),
  c('multan', 'Multan', 'ملتان', 'ملتان', 'Pakistan', 30.1575, 71.4687, 'Asia/Karachi', 'karachi', true),
  c('peshawar', 'Peshawar', 'بيشاور', 'پشاور', 'Pakistan', 34.0151, 71.5785, 'Asia/Karachi', 'karachi', true),
  c('quetta', 'Quetta', 'كويتا', 'کوئٹہ', 'Pakistan', 30.1798, 66.975, 'Asia/Karachi', 'karachi', true),
  c('hyderabadpk', 'Hyderabad (Pakistan)', 'حيدر آباد (باكستان)', 'حیدرآباد (پاکستان)', 'Pakistan', 25.396, 68.3578, 'Asia/Karachi', 'karachi', true),
  c('sialkot', 'Sialkot', 'سيالكوت', 'سیالکوٹ', 'Pakistan', 32.4945, 74.5229, 'Asia/Karachi', 'karachi', true),
  c('gujranwala', 'Gujranwala', 'غوجرانوالا', 'گوجرانوالہ', 'Pakistan', 32.1877, 74.1945, 'Asia/Karachi', 'karachi', true),
  // India, Bangladesh, others in South Asia
  c('delhi', 'Delhi', 'دلهي', 'دہلی', 'India', 28.6139, 77.209, 'Asia/Kolkata', 'karachi', true),
  c('mumbai', 'Mumbai', 'مومباي', 'ممبئی', 'India', 19.076, 72.8777, 'Asia/Kolkata', 'karachi', true),
  c('hyderabadin', 'Hyderabad (India)', 'حيدر آباد (الهند)', 'حیدرآباد (بھارت)', 'India', 17.385, 78.4867, 'Asia/Kolkata', 'karachi', true),
  c('lucknow', 'Lucknow', 'لكناو', 'لکھنؤ', 'India', 26.8467, 80.9462, 'Asia/Kolkata', 'karachi', true),
  c('kolkata', 'Kolkata', 'كلكتا', 'کولکاتا', 'India', 22.5726, 88.3639, 'Asia/Kolkata', 'karachi', true),
  c('chennai', 'Chennai', 'تشيناي', 'چنئی', 'India', 13.0827, 80.2707, 'Asia/Kolkata', 'karachi', true),
  c('bengaluru', 'Bengaluru', 'بنغالورو', 'بنگلورو', 'India', 12.9716, 77.5946, 'Asia/Kolkata', 'karachi', true),
  c('dhaka', 'Dhaka', 'دكا', 'ڈھاکہ', 'Bangladesh', 23.8103, 90.4125, 'Asia/Dhaka', 'karachi', true),
  c('chittagong', 'Chattogram', 'شيتاغونغ', 'چٹاگانگ', 'Bangladesh', 22.3569, 91.7832, 'Asia/Dhaka', 'karachi', true),
  c('kabul', 'Kabul', 'كابل', 'کابل', 'Afghanistan', 34.5553, 69.2075, 'Asia/Kabul', 'karachi', true),
  c('colombo', 'Colombo', 'كولومبو', 'کولمبو', 'Sri Lanka', 6.9271, 79.8612, 'Asia/Colombo', 'karachi'),
  // South-east Asia
  c('jakarta', 'Jakarta', 'جاكرتا', 'جکارتا', 'Indonesia', -6.2088, 106.8456, 'Asia/Jakarta', 'singapore'),
  c('kualalumpur', 'Kuala Lumpur', 'كوالالمبور', 'کوالالمپور', 'Malaysia', 3.139, 101.6869, 'Asia/Kuala_Lumpur', 'singapore'),
  c('singapore', 'Singapore', 'سنغافورة', 'سنگاپور', 'Singapore', 1.3521, 103.8198, 'Asia/Singapore', 'singapore'),
  // Africa and diaspora
  c('lagos', 'Lagos', 'لاغوس', 'لاگوس', 'Nigeria', 6.5244, 3.3792, 'Africa/Lagos', 'mwl'),
  c('nairobi', 'Nairobi', 'نيروبي', 'نیروبی', 'Kenya', -1.2921, 36.8219, 'Africa/Nairobi', 'mwl'),
  c('london', 'London', 'لندن', 'لندن', 'United Kingdom', 51.5074, -0.1278, 'Europe/London', 'mwl'),
  c('newyork', 'New York', 'نيويورك', 'نیویارک', 'United States', 40.7128, -74.006, 'America/New_York', 'northamerica'),
  c('toronto', 'Toronto', 'تورنتو', 'ٹورنٹو', 'Canada', 43.6532, -79.3832, 'America/Toronto', 'northamerica'),
];

export const DEFAULT_CITY_ID = 'dubai';
export const cityById = (id: string) => CITIES.find((x) => x.id === id);
