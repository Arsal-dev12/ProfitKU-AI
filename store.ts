import { create } from 'zustand';
import { User, Activity, View, Language } from './types';

interface AppState {
  user: User | null;
  currentView: View;
  language: Language;
  activities: Activity[];
  isSidebarOpen: boolean;
  
  // Actions
  loginWithGoogle: (credential: string) => void;
  checkSession: () => void;
  logout: () => void;
  upgradePro: () => void;
  setView: (view: View) => void;
  setLanguage: (lang: Language) => void;
  toggleSidebar: () => void;
  addActivity: (activity: Omit<Activity, 'id' | 'createdAt'>) => void;
  deleteActivity: (id: number) => void;
}

// Helper to decode Google JWT without external library
const parseJwt = (token: string) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
};

export const useStore = create<AppState>((set, get) => ({
  user: null,
  currentView: View.AUTH,
  language: 'ID',
  activities: [],
  isSidebarOpen: false,

  checkSession: () => {
    const savedUser = localStorage.getItem('profitku_user');
    const savedActivities = localStorage.getItem('profitku_activities');
    
    if (savedUser) {
      set({ 
        user: JSON.parse(savedUser), 
        currentView: View.DASHBOARD,
        activities: savedActivities ? JSON.parse(savedActivities) : []
      });
    }
  },

  loginWithGoogle: (credential: string) => {
    const payload = parseJwt(credential);
    if (payload) {
      const newUser: User = {
        id: payload.sub,
        username: payload.name,
        email: payload.email,
        picture: payload.picture,
        isPro: true, // Defaulting to PRO as requested
      };
      
      localStorage.setItem('profitku_user', JSON.stringify(newUser));
      set({ user: newUser, currentView: View.DASHBOARD });
    }
  },

  logout: () => {
    localStorage.removeItem('profitku_user');
    set({ user: null, currentView: View.AUTH, activities: [] });
  },

  upgradePro: () => {
    const currentUser = get().user;
    if (currentUser) {
      const updatedUser = { ...currentUser, isPro: true, subscriptionType: 'monthly' as const };
      set({ user: updatedUser });
      localStorage.setItem('profitku_user', JSON.stringify(updatedUser));
    }
  },

  setView: (view) => set({ currentView: view, isSidebarOpen: false }),

  setLanguage: (lang) => set({ language: lang }),

  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),

  addActivity: (activity) => {
    const newActivity: Activity = {
        id: Date.now(),
        createdAt: new Date().toISOString(),
        ...activity
    };
    
    set((state) => {
        const updatedActivities = [newActivity, ...state.activities];
        localStorage.setItem('profitku_activities', JSON.stringify(updatedActivities));
        return { activities: updatedActivities };
    });
  },

  deleteActivity: (id) => {
    set((state) => {
        const updatedActivities = state.activities.filter(a => a.id !== id);
        localStorage.setItem('profitku_activities', JSON.stringify(updatedActivities));
        return { activities: updatedActivities };
    });
  }
}));

// Simple dictionary for translations
export const translations: Record<Language, Record<string, string>> = {
  ID: {
    dashboard: "Dashboard",
    hpp: "Kalkulator HPP",
    pricing: "Analisis Harga",
    bep: "Analisis BEP",
    chef: "Food Chef (Ide)",
    menu: "Menu Magic",
    logout: "Keluar",
    upgrade: "Upgrade PRO",
    welcome: "Selamat datang kembali",
    recent: "Aktivitas Terakhir",
    analyze: "Analisa dengan AI",
    generate: "Buat Gambar",
    edit: "Edit Gambar",
    locked: "Fitur Terkunci",
    upgrade_cta: "Buka Potensi Penuh dengan PRO",
    loading: "Memproses...",
  },
  EN: {
    dashboard: "Dashboard",
    hpp: "COGS Calculator",
    pricing: "Pricing Analysis",
    bep: "BEP Analysis",
    chef: "Food Chef (Ideas)",
    menu: "Menu Magic",
    logout: "Logout",
    upgrade: "Upgrade PRO",
    welcome: "Welcome back",
    recent: "Recent Activity",
    analyze: "Analyze with AI",
    generate: "Generate Image",
    edit: "Edit Image",
    locked: "Feature Locked",
    upgrade_cta: "Unlock Full Potential with PRO",
    loading: "Processing...",
  },
  DE: { dashboard: "Armaturenbrett", hpp: "COGS Rechner", pricing: "Preisanalyse", bep: "BEP Analyse", chef: "Küchenchef", menu: "Menü Magie", logout: "Abmelden", upgrade: "Upgrade PRO", welcome: "Willkommen zurück", recent: "Letzte Aktivität", analyze: "Analysieren", generate: "Generieren", edit: "Bearbeiten", locked: "Gesperrt", upgrade_cta: "Schalte PRO frei", loading: "Verarbeitung..." },
  AR: { dashboard: "لوحة القيادة", hpp: "حاسبة التكلفة", pricing: "تحليل السعر", bep: "نقطة التعادل", chef: "شيف الطعام", menu: "سحر القائمة", logout: "خروج", upgrade: "ترقية", welcome: "أهلاً بعودتك", recent: "النشاط الأخير", analyze: "تحليل", generate: "يولد", edit: "تعديل", locked: "مقفول", upgrade_cta: "احصل على PRO", loading: "جار التحميل..." },
  RU: { dashboard: "Дашборд", hpp: "Калькулятор", pricing: "Анализ цен", bep: "Анализ BEP", chef: "Шеф-повар", menu: "Магия меню", logout: "Выйти", upgrade: "Обновить PRO", welcome: "С возвращением", recent: "Недавние", analyze: "Анализ", generate: "Создать", edit: "Изменить", locked: "Заблокировано", upgrade_cta: "Получить PRO", loading: "Обработка..." },
  JP: { dashboard: "ダッシュボード", hpp: "原価計算", pricing: "価格分析", bep: "損益分岐点", chef: "フードシェフ", menu: "メニューマジック", logout: "ログアウト", upgrade: "PROにアップグレード", welcome: "お帰りなさい", recent: "最近のアクティビティ", analyze: "AI分析", generate: "生成", edit: "編集", locked: "ロック", upgrade_cta: "PRO版を入手", loading: "処理中..." },
  PT: { dashboard: "Painel", hpp: "Calculadora de Custos", pricing: "Análise de Preço", bep: "Análise BEP", chef: "Chef de Cozinha", menu: "Menu Mágico", logout: "Sair", upgrade: "Atualizar PRO", welcome: "Bem-vindo de volta", recent: "Atividade Recente", analyze: "Analisar", generate: "Gerar", edit: "Editar", locked: "Bloqueado", upgrade_cta: "Obter PRO", loading: "Processando..." },
};