export type EventKind = 'tap' | 'minus' | 'reset' | 'undo';

/** One thing the user did. The app never stores totals, only events; totals are derived. */
export interface CountEvent {
  id: string;
  /** Milliseconds since 1970 (UTC). */
  t: number;
  tasbeehId: string;
  kind: EventKind;
  /** Only for kind 'undo': the id of the event being undone. */
  target?: string;
}

export interface TasbeehDef {
  id: string;
  arabic: string;
  /** Key used by the translation files, e.g. "subhanallah". */
  nameKey: string;
  /** Beads per round. */
  target: number;
  /** Only for tasbeehs the user added (for example from a dua): the label to show instead of a translated name. */
  name?: string;
}

export type CounterStyle = 'ring' | 'pad' | 'beads';
export type PatternStyle = 'star' | 'lattice' | 'scales';
export type ThemeId = 'midnight' | 'emerald' | 'sandstone';
export type LangId = 'en' | 'ar' | 'ur';

export type PrayerMethodId = 'mwl' | 'egyptian' | 'karachi' | 'ummalqura' | 'dubai' | 'qatar' | 'kuwait' | 'turkey' | 'singapore' | 'northamerica' | 'moonsighting';

export interface Location {
  /** id from the bundled city list, or 'custom' for typed or device coordinates */
  cityId: string;
  /** shown name for custom places */
  name: string;
  lat: number;
  lon: number;
  tz: string;
}

export interface Settings {
  language: LangId;
  counterStyle: CounterStyle;
  pattern: PatternStyle;
  /** Prayer-time alerts (Android app only) */
  adhanAlerts: boolean;
  theme: ThemeId;
  vibrate: boolean;
  /** 0 = normal, 1 = large, 2 = extra large */
  textSize: 0 | 1 | 2;
  dailyGoal: number;
  weeklyGoal: number;
  monthlyGoal: number;
  /** 0 = Sunday ... 6 = Saturday */
  weekStart: 0 | 1 | 6;
  activeTasbeehId: string;
  onboarded: boolean;
  /** Optional first name for the greeting. Stored only on the phone. */
  userName: string;
  /** Tasbeehs the user added, for example from the Dua of the Day. Stored only on the phone. */
  customTasbeehs: TasbeehDef[];
  location: Location;
  /** Keep the prayer location in step with the phone's location. Manual choices switch this off. */
  autoLocation: boolean;
  prayerMethod: PrayerMethodId;
  hanafi: boolean;
  /** minutes added to each prayer time, -15..+15 */
  prayerOffsets: { fajr: number; dhuhr: number; asr: number; maghrib: number; isha: number };
  hour12: boolean;
  /** shift the Hijri date, -2..+2 days */
  hijriAdjust: number;
  /** Dua of the Day reminder (Android app only) */
  duaReminder: boolean;
  /** 'maghrib' = about 15 minutes after Maghrib; 'fixed' = at duaReminderTime */
  duaReminderMode: 'maghrib' | 'fixed';
  /** 24-hour "HH:MM", used when the mode is 'fixed' */
  duaReminderTime: string;
  /** Show the Good Deed Account on the Journey screen */
  ledgerVisible: boolean;
  /** Once a day, when leaving with the Android back button, show a short summary of today */
  exitSummary: boolean;
}

export interface TasbeehState {
  /** Taps since the last reset (can exceed target: rounds continue). */
  round: number;
  /** All-time taps for this tasbeeh. */
  lifetime: number;
}
