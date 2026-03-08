import { useState } from 'react';
import { subDays, startOfDay, endOfDay } from 'date-fns';
import { DateRange } from '../types';

export type PresetKey = '24h' | '7d' | '30d' | '90d' | 'custom';

export interface DateRangeState {
  range: DateRange;
  preset: PresetKey;
  setPreset: (preset: PresetKey) => void;
  setCustomRange: (range: DateRange) => void;
}

const PRESETS: Record<Exclude<PresetKey, 'custom'>, () => DateRange> = {
  '24h': () => ({ startDate: subDays(new Date(), 1), endDate: new Date() }),
  '7d': () => ({ startDate: startOfDay(subDays(new Date(), 7)), endDate: endOfDay(new Date()) }),
  '30d': () => ({ startDate: startOfDay(subDays(new Date(), 30)), endDate: endOfDay(new Date()) }),
  '90d': () => ({ startDate: startOfDay(subDays(new Date(), 90)), endDate: endOfDay(new Date()) }),
};

export function useDateRange(defaultPreset: PresetKey = '7d'): DateRangeState {
  const [preset, setPresetState] = useState<PresetKey>(defaultPreset);
  const [range, setRange] = useState<DateRange>(
    defaultPreset !== 'custom' ? PRESETS[defaultPreset]() : { startDate: subDays(new Date(), 7), endDate: new Date() }
  );

  function setPreset(p: PresetKey): void {
    setPresetState(p);
    if (p !== 'custom') {
      setRange(PRESETS[p]());
    }
  }

  function setCustomRange(r: DateRange): void {
    setPresetState('custom');
    setRange(r);
  }

  return { range, preset, setPreset, setCustomRange };
}
