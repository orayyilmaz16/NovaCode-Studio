// Alışkanlık deposuna React bağlantısı: değişince yeniden çizer (useSyncExternalStore, kararlı anlık görüntü).
import { useSyncExternalStore } from 'react';
import { habits, type HabitData } from './habits';

export const useHabits = (): HabitData => useSyncExternalStore(habits.subscribe, habits.get, habits.get);
