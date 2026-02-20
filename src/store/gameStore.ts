import { create } from 'zustand';

export type GameState =
  | 'INIT'
  | 'DOOR_CHECK'
  | 'FIND_CLUE'
  | 'OVEN_ON'
  | 'CODE_451'
  | 'CHANDELIER_FIRE'
  | 'COASTERS_REVEAL'
  | 'WATER_WEIGHT'
  | 'ESCAPE'
  | 'WIN'
  | 'LOSE';

type Store = {
  gameState: GameState;
  message: string;
  timer: number;
  temperature: number;
  maxTemperature: number;
  hasKey: boolean;
  handleBroken: boolean;
  dialVisible: boolean;
  glassOpen: boolean;
  phoneBlink: boolean;
  phoneRead: boolean;
  ovenEnabled: boolean;
  ceilingOpen: number;
  chandelierDrop: number;
  redLight: number;
  ventOpen: number;
  coastersPressed: number;
  waterBuffer: number;
  flaskPicked: boolean;
  flaskPlaced: boolean;
  bookRead: boolean;
  gameOverText: string;
  start: () => void;
  tick: () => void;
  clickDoorHandle: () => void;
  pickupKey: () => void;
  clickGlass: () => void;
  clickPhone: () => void;
  clickDial: () => void;
  readBook: () => void;
  submitCode451: () => void;
  clickCooler: () => void;
  clickCoaster: () => void;
  evaporationTick: () => void;
  pickupFlask: () => void;
  placeFlask: () => void;
  tryEscape: () => void;
};

const HEAT_BY_STATE: Record<GameState, number> = {
  INIT: 0,
  DOOR_CHECK: 0,
  FIND_CLUE: 0,
  OVEN_ON: 0.12,
  CODE_451: 0.18,
  CHANDELIER_FIRE: 0.28,
  COASTERS_REVEAL: 0.3,
  WATER_WEIGHT: 0.34,
  ESCAPE: 0.38,
  WIN: 0,
  LOSE: 0
};

export const useGameStore = create<Store>((set, get) => ({
  gameState: 'INIT',
  message: 'Осмотритесь в комнате.',
  timer: 0,
  temperature: 20,
  maxTemperature: 120,
  hasKey: false,
  handleBroken: false,
  dialVisible: false,
  glassOpen: false,
  phoneBlink: false,
  phoneRead: false,
  ovenEnabled: false,
  ceilingOpen: 0,
  chandelierDrop: 0,
  redLight: 0,
  ventOpen: 0,
  coastersPressed: 0,
  waterBuffer: 0,
  flaskPicked: false,
  flaskPlaced: false,
  bookRead: false,
  gameOverText: '',

  start: () => set({ gameState: 'DOOR_CHECK', message: 'Подойдите к двери и проверьте ручку.' }),

  tick: () => {
    const s = get();
    if (s.gameState === 'WIN' || s.gameState === 'LOSE') return;

    const heat = HEAT_BY_STATE[s.gameState];
    const nextTemp = s.temperature + heat;
    if (nextTemp >= s.maxTemperature) {
      set({
        temperature: s.maxTemperature,
        gameState: 'LOSE',
        gameOverText: 'ВЫ СГОРЕЛИ',
        message: 'Слишком жарко...'
      });
      return;
    }

    set({ timer: s.timer + 1, temperature: nextTemp });
  },

  clickDoorHandle: () => {
    const s = get();
    if (s.gameState !== 'DOOR_CHECK') return;
    set({
      handleBroken: true,
      dialVisible: true,
      gameState: 'FIND_CLUE',
      message: 'Ручка отвалилась. Здесь какой-то регулятор температуры.'
    });
  },

  pickupKey: () => {
    const s = get();
    if (s.gameState !== 'FIND_CLUE' || s.hasKey) return;
    set({ hasKey: true, message: 'Вы нашли ключ. Возможно, стоит проверить стекло у ресепшена.' });
  },

  clickGlass: () => {
    const s = get();
    if (s.gameState !== 'FIND_CLUE' || !s.hasKey) return;
    set({ glassOpen: true, phoneBlink: true, message: 'За стеклом манекен и телефон. Телефон звонит!' });
  },

  clickPhone: () => {
    const s = get();
    if (s.gameState !== 'FIND_CLUE' || !s.glassOpen) return;
    set({
      phoneRead: true,
      phoneBlink: false,
      gameState: 'OVEN_ON',
      message: '«ИГРАЙТЕ ПО ПРАВИЛАМ». Вернитесь к регулятору у двери.'
    });
  },

  clickDial: () => {
    const s = get();
    if (!s.dialVisible) return;

    if (s.gameState === 'OVEN_ON') {
      set({
        ovenEnabled: true,
        ceilingOpen: 1,
        redLight: 1,
        gameState: 'CODE_451',
        message: 'Печь включена. Температура растёт! Найдите подсказку с кодом.'
      });
      return;
    }

    if (s.gameState === 'CODE_451' && s.bookRead) {
      const code = window.prompt('Введите код:');
      if (code === '451') {
        get().submitCode451();
      } else {
        set({ message: 'Неверный код.' });
      }
    }
  },

  readBook: () => {
    const s = get();
    if (s.gameState !== 'CODE_451') return;
    set({ bookRead: true, message: 'Рэй Брэдбери. 451 градус. Похоже это код.' });
  },

  submitCode451: () => {
    const s = get();
    if (s.gameState !== 'CODE_451') return;
    set({
      gameState: 'CHANDELIER_FIRE',
      chandelierDrop: 1,
      message: 'Дверь не открылась! Люстра опускается. Проверьте кулер.'
    });
  },

  clickCooler: () => {
    const s = get();
    if (s.gameState === 'CHANDELIER_FIRE') {
      set({ gameState: 'COASTERS_REVEAL', message: 'Табличка: "Используйте подставки".' });
      return;
    }

    if (s.gameState === 'WATER_WEIGHT' || s.gameState === 'ESCAPE') {
      set({ waterBuffer: Math.min(5, s.waterBuffer + 1), message: 'Вы набрали воду из кулера.' });
    }
  },

  clickCoaster: () => {
    const s = get();

    if (s.gameState === 'COASTERS_REVEAL') {
      set({
        ventOpen: 0.1,
        gameState: 'WATER_WEIGHT',
        message: 'Нужно зажать все 6 подставок одновременно.'
      });
      return;
    }

    if (s.gameState === 'WATER_WEIGHT' || s.gameState === 'ESCAPE') {
      if (s.waterBuffer <= 0) {
        set({ message: 'Нужно сначала набрать воду в кулере.' });
        return;
      }
      const filled = Math.min(6, s.coastersPressed + 1);
      const newVent = Math.min(0.95, filled / 6);
      const nextState = filled === 6 ? 'ESCAPE' : s.gameState;
      set({
        coastersPressed: filled,
        waterBuffer: s.waterBuffer - 1,
        ventOpen: newVent,
        gameState: nextState,
        message:
          filled === 6
            ? 'Решётка почти открыта, но вода испаряется слишком быстро!'
            : `Подставок заполнено: ${filled}/6.`
      });
    }
  },

  evaporationTick: () => {
    const s = get();
    if (s.gameState !== 'WATER_WEIGHT' && s.gameState !== 'ESCAPE') return;
    if (s.flaskPlaced) return;
    if (s.coastersPressed <= 0) return;

    const nextCoasters = Math.max(0, s.coastersPressed - 1);
    set({
      coastersPressed: nextCoasters,
      ventOpen: Math.max(0.1, nextCoasters / 6),
      message: 'Вода выкипает! Решётка снова закрывается.'
    });
  },

  pickupFlask: () => {
    const s = get();
    if (s.gameState !== 'ESCAPE' || s.flaskPicked) return;
    set({ flaskPicked: true, message: 'Тяжёлая фляжка подобрана. Поставьте её на подставку.' });
  },

  placeFlask: () => {
    const s = get();
    if (!s.flaskPicked || s.flaskPlaced || s.gameState !== 'ESCAPE') return;
    set({ flaskPlaced: true, ventOpen: 1, coastersPressed: 6, message: 'Решётка зафиксирована полностью открытой!' });
  },

  tryEscape: () => {
    const s = get();
    if (s.gameState !== 'ESCAPE' || !s.flaskPlaced || s.ventOpen < 0.99) return;
    set({ gameState: 'WIN', gameOverText: 'ПОБЕДА! Вы спаслись из печи', message: 'Вы выбрались через вентиляцию.' });
  }
}));
