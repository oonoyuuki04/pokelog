import React, { useState, useRef, useEffect } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { Html5Qrcode } from 'html5-qrcode'
import {
    Plus,
    Settings2,
    ChevronLeft,
    ChevronRight,
    Target,
    Utensils,
    Bath,
    Home,
    Check,
    Crown,
    Lock,
    FileText,
    UserCircle,
    X,
    Share2,
    Cloud,
    Users,
    ShoppingBag,
    Palette,
    Sparkles,
    Newspaper,
    ExternalLink,
    MessageSquareHeart,
    LayoutGrid,
    Wallet,
    ArrowRight,
    List,
    Calendar as CalendarIcon,
    UserPlus,
    ShieldAlert,
    Camera,
    Heart,
    Ghost,
    ShieldCheck,
    Coins,
    History,
    Clock,
    Star,
    Music,
    Gift,
    HandCoins,
    Pencil,
    Baby,
    Gamepad2,
    Car,
    Cake,
    ToyBrick,
    MousePointer2,
    QrCode,
    BookOpen as BookOpenCheck,
    BarChart3,
    PieChart,
    TrendingUp,
    Download,
    Trash2,
    Dog,
    ShoppingCart,
    Shirt,
    Package,
    Video,
    Pointer,
    Menu,
    Layout as LayoutIcon,
    Minus
} from 'lucide-react'
import { motion, AnimatePresence, useAnimation } from 'framer-motion'

// --- Types ---
type ViewMode = 'list' | 'calendar' | 'settings' | 'shop' | 'news' | 'analysis' | 'report' | 'summary' | 'premium' | 'history' | 'setup'
type UserMode = 'child' | 'parent'
type ThemeMode = 'modern' | 'rich' | 'minimal'
type AddType = 'chore' | 'income' | 'expense'

interface ChildProfile {
    id: string;
    name: string;
    furigana: string;
    balance: number;
    goal: string;
    goalFurigana: string;
    goalAmount: number;
    initial: string;
    photo: string | null;
    color: string;
    readingLevel: 'none' | 'some'; // none: よめない, some: よめる
    gender: 'boy' | 'girl'; // boy: くん, girl: ちゃん
    level: number;
    exp: number;
    bankModeEnabled: boolean;
    bankInterestRate: number; // Percentage bonus on chores
    balanceInterestEnabled: boolean; // Enable monthly balance interest
    balanceInterestRate: number; // Monthly interest rate on balance
    lastInterestDate: string; // Last interest calculation date (YYYY-MM-DD)
    customPricing?: Record<number, number>; // Mapping chore ID to custom reward amount
    customPenalties?: Record<number, number>; // Mapping chore ID to custom penalty amount
    wallpaper?: string | null; // Selected wallpaper URL for this child
}

interface AppRecord {
    id: number;
    childId: string;
    title: string;
    amount: number;
    date: string; // YYYY-MM-DD
    category: string;
    type: 'chore' | 'income' | 'expense';
}

interface CustomCategory {
    id: string;
    name: string;
    icon: string; // lucide-react icon name
    color: string; // Tailwind color class
    defaultAmount: number;
    type: 'chore' | 'income' | 'expense';
    createdBy: string; // profile ID
}

// --- Global Helper Components ---
function ParticleStars() {
    return (
        <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 1, overflow: 'hidden' }}>
            {[...Array(30)].map((_, i) => {
                const colors = ['#FBBF24', '#FCD34D', '#FDE68A', '#FFFBEB']; // Amber Gold celestial tones
                const color = colors[i % colors.length];
                const leftPos = Math.random() * 100;
                const delay = Math.random() * 8;
                const duration = Math.random() * 5 + 7;

                return (
                    <motion.div
                        key={i}
                        initial={{
                            left: `${leftPos}%`,
                            top: '110%',
                            opacity: 0,
                            scale: Math.random() * 0.5 + 0.5,
                        }}
                        animate={{
                            opacity: [0, 0.3, 0.3, 0],
                            scale: [0.5, 1.2, 1.2, 0.5],
                            top: '-10%',
                            left: `${leftPos + (Math.random() * 10 - 5)}%`, // Slowly drift sideways
                        }}
                        transition={{
                            duration: duration,
                            repeat: Infinity,
                            delay: delay,
                            ease: "linear"
                        }}
                        style={{
                            position: 'absolute',
                            color: color,
                            filter: `drop-shadow(0 0 8px ${color})`,
                        }}
                    >
                        <Star size={Math.random() * 14 + 10} fill="currentColor" stroke="none" />
                    </motion.div>
                );
            })}
        </div>
    );
}

// --- Ad Banner Component (Free Tier Only) ---
function AdBanner({ position = 'horizontal', className = '' }: { position?: 'horizontal' | 'vertical'; className?: string }) {
    return (
        <div className={`bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden ${className}`}>
            <div className="text-center p-4">
                <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest mb-2">ADVERTISEMENT</p>
                {position === 'horizontal' ? (
                    <div className="w-full h-24 bg-gradient-to-r from-slate-100 to-slate-200 rounded-xl flex items-center justify-center relative overflow-hidden group cursor-pointer">
                        <div className="absolute inset-0 bg-white/50 opacity-0 group-hover:opacity-100 transition-opacity" />
                        <p className="text-xs text-slate-400 font-black italic">Google AdMob Banner</p>
                        <div className="absolute bottom-2 right-2 text-[8px] text-slate-300">Sponsored</div>
                    </div>
                ) : (
                    <div className="w-full h-64 bg-gradient-to-b from-slate-100 to-slate-200 rounded-xl flex items-center justify-center relative overflow-hidden group cursor-pointer">
                        <div className="absolute inset-0 bg-white/50 opacity-0 group-hover:opacity-100 transition-opacity" />
                        <p className="text-xs text-slate-400 font-black italic">Google AdMob Rect</p>
                        <div className="absolute bottom-2 right-2 text-[8px] text-slate-300">Sponsored</div>
                    </div>
                )}
                <button
                    className="mt-2 text-[9px] text-indigo-600 font-black hover:text-indigo-800 transition-colors"
                    onClick={() => {
                        if (confirm('プレミアムプランにアップグレードして広告を非表示にしますか？')) {
                            // Using window.location.hash mostly for demo effect here, ideally use state
                            const event = new CustomEvent('navigate-settings');
                            window.dispatchEvent(event);
                        }
                    }}
                >
                    広告を非表示にする →
                </button>
            </div>
        </div>
    );
}

// --- Affiliate Data ---
// ここにAmazonや楽天のアフィリエイト商品を追加してください
const affiliateItems = [
    {
        id: 'item1',
        title: 'ポケモン図鑑 スマホロトム',
        desc: '大人気！アニメと同じ声でしゃべるポケモン図鑑。',
        price: '¥9,800',
        image: '/dachin.png', // 商品画像のURL
        link: 'https://amazon.co.jp/...' // アフィリエイトリンク
    },
    {
        id: 'item2',
        title: 'Nintendo Switch Joy-Con',
        desc: 'みんなで遊べるゲーム機本体！',
        price: '¥32,980',
        image: '/dachin.png',
        link: 'https://rakuten.co.jp/...'
    },
    {
        id: 'item3',
        title: 'ピカチュウ ぬいぐるみ',
        desc: 'ふわふわの手触りで抱き心地バツグン。',
        price: '¥2,500',
        image: '/dachin.png',
        link: 'https://amazon.co.jp/...'
    },
];

// --- Native Advanced Ad Component (Affiliate) ---
// アプリのUIデザインに合わせた商品紹介カード
function NativeAd({ type = 'list-item' }: { type?: 'list-item' | 'card' }) {
    // ランダムに1つ商品を選択 (Hydration mismatchを防ぐためuseEffectで設定推奨だが、一旦簡易的に)
    const [item, setItem] = useState(affiliateItems[0]);

    useEffect(() => {
        setItem(affiliateItems[Math.floor(Math.random() * affiliateItems.length)]);
    }, []);

    if (type === 'list-item') {
        return (
            <a href={item.link} target="_blank" rel="noopener noreferrer" className="no-underline block">
                <div className="bg-white p-4 rounded-3xl flex justify-between items-center shadow-sm border border-slate-100 relative overflow-hidden group hover:bg-slate-50 transition-colors">
                    <div className="absolute top-2 right-2 px-1.5 py-0.5 bg-slate-100 text-[8px] font-bold text-slate-400 rounded-md">PR</div>
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center shrink-0 border border-slate-100 p-1 relative">
                            {/* 商品画像 */}
                            <img src={item.image} alt={item.title} className="w-full h-full object-contain" />
                        </div>
                        <div className="flex flex-col items-start text-left flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-0.5 w-full">
                                <span className="text-xs font-black text-slate-800 truncate w-full">{item.title}</span>
                            </div>
                            <span className="text-[10px] text-slate-500 line-clamp-1 mb-1">{item.desc}</span>
                            <div className="flex items-center gap-2">
                                <span className="text-sm font-black text-rose-500 italic">{item.price}</span>
                                <div className="flex gap-0.5">
                                    <Star size={10} className="fill-amber-400 text-amber-400" />
                                    <Star size={10} className="fill-amber-400 text-amber-400" />
                                    <Star size={10} className="fill-amber-400 text-amber-400" />
                                    <Star size={10} className="fill-amber-400 text-amber-400" />
                                    <Star size={10} className="fill-slate-200 text-slate-200" />
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="ml-2 px-3 py-1.5 bg-rose-50 text-rose-600 rounded-full text-[10px] font-black whitespace-nowrap group-hover:bg-rose-100 transition-colors">
                        見る
                    </div>
                </div>
            </a>
        );
    }
    return null;
}

const categories = [
    { id: 1, title: 'お料理', reward: 10, penalty: 10, icon: <Utensils size={48} />, color: 'bg-orange-50 text-orange-600' },
    { id: 2, title: 'おそうじ', reward: 10, penalty: 10, icon: <Home size={48} />, color: 'bg-blue-50 text-blue-600' },
    { id: 3, title: 'おふろ', reward: 10, penalty: 10, icon: <Bath size={48} />, color: 'bg-emerald-50 text-emerald-600' },
    { id: 4, title: '食器のお片付け', reward: 10, penalty: 10, icon: <Utensils size={48} />, color: 'bg-cyan-50 text-cyan-600' },
    { id: 5, title: '洗濯物たたみ', reward: 10, penalty: 10, icon: <Shirt size={48} />, color: 'bg-purple-50 text-purple-600' },
    { id: 6, title: 'ゴミ出し', reward: 10, penalty: 10, icon: <Trash2 size={48} />, color: 'bg-slate-50 text-slate-600' },
    { id: 7, title: 'ペットの世話', reward: 10, penalty: 10, icon: <Dog size={48} />, color: 'bg-amber-50 text-amber-600' },
    { id: 8, title: 'お買い物の手伝い', reward: 10, penalty: 10, icon: <ShoppingCart size={48} />, color: 'bg-green-50 text-green-600' },
    { id: 9, title: 'お部屋の片付け', reward: 10, penalty: 10, icon: <Sparkles size={48} />, color: 'bg-pink-50 text-pink-600' },
    { id: 10, title: 'お弁当作り', reward: 10, penalty: 10, icon: <Package size={48} />, color: 'bg-rose-50 text-rose-600' },
]

const newsItems = [
    {
        id: 1,
        title: 'お小遣い、いつから？どう渡す？',
        category: 'お金教育',
        image: 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=800&q=80',
        description: '成功するお小遣い教育のコツを、専門家が分かりやすく解説します。',
        isPremium: false
    },
    {
        id: 2,
        title: '銀行モードと利息機能の活用術',
        category: 'アプリの使い方',
        image: 'https://images.unsplash.com/photo-1550565118-3a14e8d0386f?w=800&q=80',
        description: 'お子様の「貯金する楽しみ」を倍増させるアドバイス。',
        isPremium: true
    },
    {
        id: 3,
        title: '2026年最新：おすすめ知育玩具',
        category: 'トレンド',
        image: 'https://images.unsplash.com/photo-1545558014-8692077e9b5c?w=800&q=80',
        description: 'ダッシュボードを彩る最新の知育玩具トレンドを限定公開！',
        isPremium: false
    },
    {
        id: 4,
        title: 'やる気を引き出す！魔法の褒め言葉',
        category: '教育のヒント',
        image: 'https://images.unsplash.com/photo-1502086223501-7ea6ecd79368?w=800&q=80',
        description: 'お手伝いがもっと楽しくなる、声かけのバリエーション。',
        isPremium: false
    },
    {
        id: 5,
        title: 'お家でできる！お手伝いアイデア帖',
        category: 'お手伝い案',
        image: 'https://images.unsplash.com/photo-1517646287270-a5a9ca602e5c?w=800&q=80',
        description: '年齢に合わせた、無理のないお手伝いリストを公開中。',
        isPremium: true
    }
]

function App() {
    // --- Global State ---
    const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false)
    const [setupMode, setSetupMode] = useState<'select' | 'new' | 'join' | null>(null)
    const [joinRole, setJoinRole] = useState<'parent' | 'child' | null>(null)
    const [showQRScanner, setShowQRScanner] = useState(false)
    const [view, setView] = useState<ViewMode>('list')
    const [userMode, setUserMode] = useState<UserMode>(() => (localStorage.getItem('deviceRole') as UserMode) || 'parent')
    const [theme, setTheme] = useState<ThemeMode>(() => (localStorage.getItem('themeMode') as ThemeMode) || 'rich')
    const [deviceRole, setDeviceRole] = useState<UserMode>(() => (localStorage.getItem('deviceRole') as UserMode) || 'parent')
    const [subscriptionPlan, setSubscriptionPlan] = useState<'free' | 'light' | 'premium_onetime' | 'premium_subscription'>(() => (localStorage.getItem('subscriptionPlan') as any) || 'free')
    const [isSyncing, setIsSyncing] = useState(false)
    const [showAdd, setShowAdd] = useState(false)
    const [addFlow, setAddFlow] = useState<{ step: number; type: AddType | null }>({ step: 0, type: null })

    const [tempData, setTempData] = useState<{ amount: number; title: string; category: string; categoryId?: number } | null>(null)
    const [showSuccess, setShowSuccess] = useState(false)
    const [isSuccessPenalty, setIsSuccessPenalty] = useState(false) // Track if the success modal should show "sad" state
    const [showApproval, setShowApproval] = useState<{ type: string; value?: any } | null>(null)

    // Custom Calendar State
    const [showCal, setShowCal] = useState(false)
    const [calDate, setCalDate] = useState(new Date())

    // Premium Features
    const [isPremium, setIsPremium] = useState(() => localStorage.getItem('isPremium') === 'true')
    const [premiumTier, setPremiumTier] = useState<string>(() => localStorage.getItem('premiumTier') || 'free')
    const [customCategories, setCustomCategories] = useState<CustomCategory[]>([])
    const [showCategoryModal, setShowCategoryModal] = useState(false)
    const [showCustomPricingModal, setShowCustomPricingModal] = useState(false)
    const [isWatchingAd, setIsWatchingAd] = useState(false)
    const [isFetchingNews, setIsFetchingNews] = useState(false)
    const [displayNews, setDisplayNews] = useState<typeof newsItems>([])

    // QR Code / Family Invitation
    const [showQRModal, setShowQRModal] = useState(false)
    const [familyId] = useState(() => localStorage.getItem('familyId') || `family-${Date.now()}`)

    // Save family ID on mount
    useEffect(() => {
        if (!localStorage.getItem('familyId')) {
            localStorage.setItem('familyId', familyId)
        }
    }, [familyId])

    // Shop/Wallpapers State
    interface ShopItem {
        id: string;
        title: string;
        price: string;
        icon: React.ReactNode;
        image?: string;
        isWallpaper?: boolean;
    }

    const [purchasedWallpapers, setPurchasedWallpapers] = useState<string[]>(() => {
        const saved = localStorage.getItem('purchasedWallpapers');
        return saved ? JSON.parse(saved) : [];
    });

    const [activeWallpaper, setActiveWallpaper] = useState<string | null>(() => localStorage.getItem('activeWallpaper'));

    const [purchasedItems, setPurchasedItems] = useState<string[]>(() => {
        const saved = localStorage.getItem('purchasedItems');
        return saved ? JSON.parse(saved) : [];
    });

    const [dachinAction, setDachinAction] = useState(0);
    const [activeInteractive, setActiveInteractive] = useState<boolean>(() => localStorage.getItem('activeInteractive') === 'true');
    const triggerDachin = () => {
        if (activeInteractive) {
            setDachinAction(prev => prev + 1);
        }
    };

    const [activeParticles, setActiveParticles] = useState<boolean>(() => localStorage.getItem('activeParticles') === 'true');
    const [activeCostume, setActiveCostume] = useState<string | null>(() => localStorage.getItem('activeCostume'));

    // --- Mascot Speech Message State ---
    const [mascotMessage, setMascotMessage] = useState<string | null>(null);
    const [mascotMood, setMascotMood] = useState<'happy' | 'sad'>('happy');
    const showMascotMessage = (msg: string, mood: 'happy' | 'sad' = 'happy') => {
        setMascotMessage(msg);
        setMascotMood(mood);
        setDachinAction(prev => prev + 1); // Also trigger animation
    };

    useEffect(() => {
        if (mascotMessage) {
            const timer = setTimeout(() => setMascotMessage(null), 4000);
            return () => clearTimeout(timer);
        }
    }, [mascotMessage]);

    // --- Profiles & Data ---
    const [profiles, setProfiles] = useState<ChildProfile[]>([
        { id: 'c1', name: 'ひなた', furigana: 'ひなた', balance: 3450, goal: 'ニンテンドースイッチ', goalFurigana: 'にんてんどーすいっち', goalAmount: 38000, initial: 'ひ', photo: null, color: 'bg-amber-400', readingLevel: 'some', gender: 'boy', level: 1, exp: 20, bankModeEnabled: false, bankInterestRate: 5, balanceInterestEnabled: false, balanceInterestRate: 5, lastInterestDate: '' },
        { id: 'c2', name: 'あかり', furigana: 'あかり', balance: 1200, goal: 'シルバニアファミリー', goalFurigana: 'しるばにあふぁみりー', goalAmount: 5000, initial: 'あ', photo: null, color: 'bg-rose-400', readingLevel: 'none', gender: 'girl', level: 1, exp: 50, bankModeEnabled: false, bankInterestRate: 5, balanceInterestEnabled: false, balanceInterestRate: 5, lastInterestDate: '' },
    ])
    const [activeChildId, setActiveChildId] = useState('c1')
    const [records, setRecords] = useState<AppRecord[]>([
        { id: 1, childId: 'c1', title: 'お皿洗い', amount: 50, date: '2026-01-28', category: 'お料理', type: 'chore' },
        { id: 2, childId: 'c1', title: 'お風呂掃除', amount: 50, date: '2026-01-27', category: 'お風呂', type: 'chore' },
        { id: 3, childId: 'c2', title: 'おばあちゃんから', amount: 500, date: '2026-01-28', category: '臨時収入', type: 'income' },
    ])

    const activeProfile = profiles.find(p => p.id === activeChildId) || profiles[0]

    // --- Sync Simulation & Role Management ---
    useEffect(() => {
        localStorage.setItem('deviceRole', deviceRole);
    }, [deviceRole]);

    useEffect(() => {
        localStorage.setItem('themeMode', theme);
    }, [theme]);

    useEffect(() => {
        localStorage.setItem('purchasedWallpapers', JSON.stringify(purchasedWallpapers));
    }, [purchasedWallpapers]);

    useEffect(() => {
        if (activeWallpaper) localStorage.setItem('activeWallpaper', activeWallpaper);
        else localStorage.removeItem('activeWallpaper');
    }, [activeWallpaper]);

    useEffect(() => {
        localStorage.setItem('purchasedItems', JSON.stringify(purchasedItems));
    }, [purchasedItems]);

    useEffect(() => {
        localStorage.setItem('activeParticles', activeParticles.toString());
    }, [activeParticles]);

    useEffect(() => {
        if (activeCostume) localStorage.setItem('activeCostume', activeCostume);
        else localStorage.removeItem('activeCostume');
    }, [activeCostume]);

    const handleSync = () => {
        setIsSyncing(true);
        setTimeout(() => {
            setIsSyncing(false);
            showMascotMessage('家族のデータを同期したよ！みんなでがんばろう！');
        }, 1500);
    };

    // --- Auto-Apply Balance Interest (Monthly) ---
    useEffect(() => {
        const checkAndApplyBalanceInterest = () => {
            const today = new Date()
            const currentMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`

            profiles.forEach(profile => {
                if (!profile.balanceInterestEnabled) return

                const lastMonth = profile.lastInterestDate?.substring(0, 7) || ''
                if (currentMonth > lastMonth && profile.balance > 0) {
                    const interest = Math.floor(profile.balance * (profile.balanceInterestRate / 100))
                    if (interest > 0) {
                        // Add interest record
                        const interestRecord: AppRecord = {
                            id: Date.now() + Math.random(),
                            childId: profile.id,
                            title: `銀行利息 (${today.getMonth() + 1}月分)`,
                            amount: interest,
                            date: today.toISOString().split('T')[0],
                            category: '銀行利息',
                            type: 'income'
                        }
                        setRecords(prev => [interestRecord, ...prev])

                        // Update profile
                        setProfiles(prev => prev.map(p =>
                            p.id === profile.id
                                ? { ...p, balance: p.balance + interest, lastInterestDate: currentMonth + '-01' }
                                : p
                        ))
                    }
                }
            })
        }

        // Check on mount and daily
        checkAndApplyBalanceInterest()
        const interval = setInterval(checkAndApplyBalanceInterest, 24 * 60 * 60 * 1000)
        return () => clearInterval(interval)
    }, [profiles])

    // --- Simulated RSS Fetching ---
    useEffect(() => {
        if (view === 'news') {
            setIsFetchingNews(true);
            // Simulate network delay
            const timer = setTimeout(() => {
                setDisplayNews(newsItems);
                setIsFetchingNews(false);
            }, 1500);
            return () => clearTimeout(timer);
        }
    }, [view])

    const sortedRecords = [...records]
        .filter(r => r.childId === activeChildId)
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 10)

    const remainingAmount = Math.max(0, activeProfile.goalAmount - activeProfile.balance)
    const progressPercent = Math.min(100, Math.max(0, Math.floor((activeProfile.balance / activeProfile.goalAmount) * 100)))

    // --- Handlers ---
    const handleFinalSubmit = (dateStr: string, isSaving: boolean = false) => {
        if (!tempData || !dateStr) return

        // Detect if this is a penalty (negative amount from chore)
        const isPenalty = tempData.amount < 0;
        const recordType = isPenalty ? 'expense' : (addFlow.type as 'chore' | 'income' | 'expense');

        const newRecord: AppRecord = {
            id: Date.now(),
            childId: activeChildId,
            title: tempData.title,
            amount: Math.abs(tempData.amount), // Store as positive, type determines direction
            date: dateStr,
            category: tempData.category,
            type: recordType
        }

        // --- Bank Mode: Interest Bonus (Only if 'Save' choice is made and not a penalty) ---
        if (addFlow.type === 'chore' && activeProfile.bankModeEnabled && isSaving && !isPenalty) {
            const bonus = Math.floor(newRecord.amount * (activeProfile.bankInterestRate / 100));
            if (bonus > 0) {
                newRecord.amount += bonus;
                newRecord.title += ` (銀行貯金ボーナス +¥${bonus})`;
            }
        }
        setRecords([newRecord, ...records])

        const balanceChange = recordType === 'expense' ? -newRecord.amount : newRecord.amount;
        const newTotalBalance = activeProfile.balance + balanceChange;
        const isNegative = newTotalBalance < 0;

        // --- Leveling Logic ---
        const expGain = addFlow.type === 'chore' ? 20 : (addFlow.type === 'income' ? 10 : 0);

        setProfiles(profiles.map(p => {
            if (p.id === activeChildId) {
                let newExp = p.exp + expGain;
                let newLevel = p.level;
                if (newExp >= 100) {
                    newLevel += 1;
                    newExp -= 100;
                }
                return { ...p, balance: newTotalBalance, exp: newExp, level: newLevel };
            }
            return p;
        }))

        // Always show success modal, even if balance is negative (debt allowed)
        if (isNegative) {
            showMascotMessage('合計のちょきんがマイナスだよ！おてつだいでとりもどそう！', 'sad');
        }

        setShowAdd(false); // Close add modal immediately regarding of result to show success modal
        resetAddFlow();
        setIsSuccessPenalty(isPenalty);
        setShowSuccess(true);
        // Auto close only for paid users (Free users must click close to watch ad)
        // Also auto-close if it's a penalty (mercy) unless you want to be strict
        if (!subscriptionPlan.startsWith('free')) {
            setTimeout(() => {
                setShowSuccess(false);
                setView('list');
            }, 2000);
        }
    }

    const handleSuccessClose = () => {
        if (subscriptionPlan.startsWith('free')) {
            // Watch Ad first
            setShowSuccess(false); // Close success modal
            setIsWatchingAd(true); // Start Ad

            // Ad duration (3 seconds)
            setTimeout(() => {
                setIsWatchingAd(false);
                setView('list'); // Go back to list after ad
            }, 3000);
        } else {
            // Premium: Close immediately
            setShowSuccess(false);
            setView('list');
        }
    }

    const resetAddFlow = () => {
        setAddFlow({ step: 0, type: null })
        setTempData(null)
        setShowCal(false)
    }

    const handleApplyTheme = (newTheme: ThemeMode) => {
        if (userMode === 'child') {
            setShowApproval({ type: 'theme', value: newTheme })
        } else {
            setTheme(newTheme)
        }
    }

    // --- Helper: Honorific ---
    const getHonorific = (_gender: 'boy' | 'girl') => '';

    // --- Date Helpers ---
    const getTodayStr = () => new Date().toISOString().split('T')[0]
    const getYesterdayStr = () => {
        const d = new Date()
        d.setDate(d.getDate() - 1)
        return d.toISOString().split('T')[0]
    }
    const getCurrentMonth = () => {
        const now = new Date()
        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    }

    // --- Helper: Translation/Furigana ---
    const t = (jp: string, childVer: string) => {
        if (userMode === 'parent') return jp;
        if (activeProfile.readingLevel === 'none') return childVer;
        return (
            <ruby>
                {jp}<rt className="text-[7px] text-indigo-400 font-bold tracking-normal">{childVer}</rt>
            </ruby>
        );
    }

    // --- Photo Upload Handler ---
    const resizeImage = (file: File, maxWidth: number, maxHeight: number): Promise<Blob> => {
        return new Promise((resolve) => {
            const img = new Image()
            img.onload = () => {
                const canvas = document.createElement('canvas')
                let width = img.width
                let height = img.height

                if (width > height) {
                    if (width > maxWidth) {
                        height *= maxWidth / width
                        width = maxWidth
                    }
                } else {
                    if (height > maxHeight) {
                        width *= maxHeight / height
                        height = maxHeight
                    }
                }

                canvas.width = width
                canvas.height = height
                const ctx = canvas.getContext('2d')!
                ctx.drawImage(img, 0, 0, width, height)

                canvas.toBlob((blob) => resolve(blob!), 'image/jpeg', 0.85)
            }
            img.src = URL.createObjectURL(file)
        })
    }

    const handlePhotoUpload = async (childId: string, file: File) => {
        // Validate file type
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
            alert('JPG, PNG, WebP形式の画像をアップロードしてください')
            return
        }

        // Resize and compress image
        const resizedImage = await resizeImage(file, 400, 400)

        // Convert to base64
        const reader = new FileReader()
        reader.onload = (e) => {
            const dataUrl = e.target?.result as string
            setProfiles(profiles.map(p =>
                p.id === childId ? { ...p, photo: dataUrl } : p
            ))
        }
        reader.readAsDataURL(resizedImage)
    }

    const handlePhotoRemove = (childId: string) => {
        setProfiles(profiles.map(p =>
            p.id === childId ? { ...p, photo: null } : p
        ))
    }

    // --- Data Export Functions ---
    const exportToCSV = () => {
        const headers = ['日付', '名前', 'タイトル', '金額', 'カテゴリ', 'タイプ']
        const rows = records
            .sort((a, b) => b.date.localeCompare(a.date))
            .map(r => {
                const profile = profiles.find(p => p.id === r.childId)
                return [
                    r.date,
                    profile?.name || '',
                    r.title,
                    r.amount,
                    r.category,
                    r.type === 'chore' ? 'お手伝い' : r.type === 'income' ? '収入' : '支出'
                ]
            })

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
        ].join('\n')

        // BOM付きUTF-8でエンコード（Excel対応）
        const bom = '\uFEFF'
        const blob = new Blob([bom + csvContent], { type: 'text/csv;charset=utf-8;' })
        const link = document.createElement('a')
        link.href = URL.createObjectURL(blob)
        link.download = `mom-help-records-${new Date().toISOString().split('T')[0]}.csv`
        link.click()
    }

    // --- Premium UI Components ---
    const PremiumBadge = () => (
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-gradient-to-r from-amber-400 to-amber-500 text-white rounded-full text-xs font-black shadow-lg">
            <Crown size={14} /> PREMIUM
        </div>
    )

    const PremiumFeatureLock = ({
        featureName,
        description
    }: {
        featureName: string
        description: string
    }) => (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-[40px] p-12 text-center border-2 border-dashed border-slate-200"
        >
            <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-amber-400 to-amber-500 rounded-full flex items-center justify-center shadow-xl">
                <Lock size={40} className="text-white" />
            </div>
            <h3 className="text-3xl font-black italic tracking-tighter text-slate-800 mb-3">{featureName}</h3>
            <p className="text-sm text-slate-500 mb-8 max-w-md mx-auto leading-relaxed">{description}</p>
            <button
                onClick={() => setView('premium')}
                className="px-10 py-5 bg-gradient-to-r from-amber-400 to-amber-500 text-white rounded-full font-black shadow-2xl hover:scale-105 transition-all border-none"
            >
                <div className="flex items-center gap-3">
                    <Crown size={24} />
                    プレミアムにアップグレード
                </div>
            </button>
        </motion.div>
    )

    // --- ONBOARDING VIEW ---
    if (!hasCompletedOnboarding) {
        // Initial mode selection
        if (setupMode === null) {
            return (
                <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 flex items-center justify-center p-6">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="w-full max-w-md space-y-8"
                    >
                        <div className="text-center space-y-4">
                            <motion.div
                                animate={{ y: [0, -10, 0], rotate: [3, -3, 3] }}
                                transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                                className="relative inline-block"
                            >
                                <div className="absolute inset-0 bg-indigo-100 blur-2xl rounded-full opacity-30 scale-125" />
                                <img src="/dachin.png" className="h-40 w-40 object-contain relative z-10" alt="Dachin" />
                            </motion.div>
                            <h1 className="text-5xl font-black tracking-tighter italic text-slate-800 uppercase">ポケろぐ</h1>
                            <p className="text-xs font-black text-indigo-400 uppercase tracking-widest">Family Money Education</p>
                        </div>

                        <div className="space-y-4">
                            <button
                                onClick={() => setSetupMode('new')}
                                className="w-full p-8 bg-white rounded-[32px] shadow-xl border-2 border-transparent hover:border-indigo-200 active:scale-95 transition-all"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
                                        <Sparkles size={32} />
                                    </div>
                                    <div className="text-left flex-1">
                                        <h3 className="text-xl font-black text-slate-800 mb-1">新規セットアップ</h3>
                                        <p className="text-xs text-slate-400 font-bold">初めてアプリを使う方</p>
                                    </div>
                                    <ChevronRight size={24} className="text-slate-300" />
                                </div>
                            </button>

                            <button
                                onClick={() => setSetupMode('join')}
                                className="w-full p-8 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-[32px] shadow-xl border-2 border-indigo-100 active:scale-95 transition-all"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-indigo-600 shadow-sm">
                                        <Users size={32} />
                                    </div>
                                    <div className="text-left flex-1">
                                        <h3 className="text-xl font-black text-slate-800 mb-1">家族に参加</h3>
                                        <p className="text-xs text-indigo-400 font-bold">QRコードで参加する</p>
                                    </div>
                                    <ChevronRight size={24} className="text-indigo-300" />
                                </div>
                            </button>
                        </div>
                    </motion.div>
                </div>
            );
        }

        // Join family - role selection
        if (setupMode === 'join' && joinRole === null) {
            return (
                <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 flex items-center justify-center p-6">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="w-full max-w-md space-y-8"
                    >
                        <button
                            onClick={() => setSetupMode(null)}
                            className="flex items-center gap-2 text-slate-400 font-black text-xs border-none bg-transparent"
                        >
                            <ChevronLeft size={20} />もどる
                        </button>

                        <div className="text-center space-y-4">
                            <div className="w-20 h-20 mx-auto bg-white rounded-2xl flex items-center justify-center text-indigo-600 shadow-lg">
                                <Users size={40} />
                            </div>
                            <h2 className="text-3xl font-black text-slate-800">どちらで参加しますか？</h2>
                            <p className="text-xs text-slate-500 font-bold">役割を選択してください</p>
                        </div>

                        <div className="space-y-4">
                            <button
                                onClick={() => {
                                    setJoinRole('parent');
                                    setShowQRScanner(true);
                                }}
                                className="w-full p-8 bg-white rounded-[32px] shadow-xl border-2 border-transparent hover:border-indigo-200 active:scale-95 transition-all"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600">
                                        <ShieldCheck size={32} />
                                    </div>
                                    <div className="text-left flex-1">
                                        <h3 className="text-xl font-black text-slate-800 mb-1">保護者として参加</h3>
                                        <p className="text-xs text-slate-400 font-bold">管理・承認ができます</p>
                                    </div>
                                    <ChevronRight size={24} className="text-slate-300" />
                                </div>
                            </button>

                            <button
                                onClick={() => {
                                    setJoinRole('child');
                                    setShowQRScanner(true);
                                }}
                                className="w-full p-8 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-[32px] shadow-xl border-2 border-emerald-100 active:scale-95 transition-all"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-emerald-600 shadow-sm">
                                        <UserCircle size={32} />
                                    </div>
                                    <div className="text-left flex-1">
                                        <h3 className="text-xl font-black text-slate-800 mb-1">子供として参加</h3>
                                        <p className="text-xs text-emerald-400 font-bold">お手伝いを記録できます</p>
                                    </div>
                                    <ChevronRight size={24} className="text-emerald-300" />
                                </div>
                            </button>
                        </div>
                    </motion.div>
                </div>
            );
        }


        // QR Scanner
        if (showQRScanner) {
            return <QRScanner
                role={joinRole!}
                onBack={() => {
                    setShowQRScanner(false);
                    setJoinRole(null);
                }}
                onSuccess={(familyData) => {
                    // Handle successful scan
                    alert(`家族グループに参加しました！\nFamily ID: ${familyData.familyId}`);
                    setDeviceRole(joinRole!);
                    setUserMode(joinRole!);
                    localStorage.setItem('deviceRole', joinRole!);
                    localStorage.setItem('familyId', familyData.familyId);
                    setHasCompletedOnboarding(true);
                }}
            />;
        }

        // New setup wizard
        return <SetupWizard
            onComplete={(data) => {
                if (data) {
                    const newProfile: ChildProfile = {
                        id: `c-${Date.now()}`,
                        name: data.name,
                        furigana: data.name,
                        balance: 0,
                        goal: data.goal,
                        goalFurigana: data.goal,
                        goalAmount: data.amount,
                        initial: data.name[0],
                        photo: null,
                        color: 'bg-indigo-400',
                        readingLevel: data.readingLevel || 'some',
                        gender: data.gender || 'boy',
                        level: 1,
                        exp: 0,
                        bankModeEnabled: false,
                        bankInterestRate: 5,
                        balanceInterestEnabled: false,
                        balanceInterestRate: 5,
                        lastInterestDate: ''
                    }
                    setProfiles([newProfile, ...profiles])
                    setActiveChildId(newProfile.id)
                    // Set as parent mode after setup
                    setUserMode('parent')
                    setDeviceRole('parent')
                    localStorage.setItem('deviceRole', 'parent')
                }
                setHasCompletedOnboarding(true)
            }}
            onShowQR={() => setShowQRModal(true)}
        />
    }


    return (
        <div className={`min-h-screen font-sans pb-32 ${theme === 'rich' ? 'relative overflow-hidden' : 'bg-slate-50 relative'}`}>
            {activeWallpaper && (
                <div className="fixed inset-0 z-[-1] overflow-hidden">
                    <img src={activeWallpaper} className="w-full h-full object-cover opacity-85" alt="wallpaper" />
                    <div className="absolute inset-0 bg-gradient-to-b from-white/10 via-white/5 to-white/30" />
                    {theme === 'rich' && <div className="bg-mesh opacity-10" />}
                </div>
            )}
            {!activeWallpaper && theme === 'rich' && (
                <>
                    <div className="bg-mesh" />
                    <div className="fixed top-[-10%] right-[-10%] w-64 h-64 bg-indigo-200/20 rounded-full blur-3xl opacity-50" />
                    <div className="fixed bottom-[-5%] left-[-5%] w-80 h-80 bg-rose-200/20 rounded-full blur-3xl opacity-50" />
                </>
            )}

            {/* Particle Effects (Special Item) - MOVED TO TOP OF DOM FOR VISIBILITY */}
            {activeParticles && <ParticleStars />}

            {/* --- Success Overlay --- */}
            <AnimatePresence>
                {showSuccess && (
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-white/95 backdrop-blur-3xl"
                    >
                        <div className="relative">
                            <motion.div initial={{ scale: 0 }} animate={{ scale: 1, rotate: 720 }} transition={{ type: 'spring', damping: 10 }} className="text-amber-400">
                                <Star size={140} fill="currentColor" stroke="none" />
                            </motion.div>
                            {[...Array(16)].map((_, i) => (
                                <motion.div
                                    key={i} initial={{ x: 0, y: 0, opacity: 1 }}
                                    animate={{ x: (Math.random() - 0.5) * 600, y: (Math.random() - 0.5) * 600, opacity: 0, scale: 0.5, rotate: 360 }}
                                    transition={{ duration: 1.2, delay: 0.2, ease: "easeOut" }}
                                    className="absolute left-1/2 top-1/2 text-amber-300"
                                ><Star size={24} fill="currentColor" /></motion.div>
                            ))}
                        </div>
                        <motion.h2 initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }} className="text-5xl font-black text-slate-800 mt-16 italic tracking-tighter uppercase">やったね！</motion.h2>
                        <motion.p initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.7 }} className="text-xl font-black text-indigo-600 mt-2 uppercase tracking-[0.4em]">きろくしました！</motion.p>
                        <div className="mt-16 h-48 flex items-center justify-center"><img src="/dachin.png" className="h-full object-contain animate-bounce" /></div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* --- Header --- */}
            <nav className={`sticky top-0 z-40 px-6 py-4 flex justify-between items-center ${theme === 'rich' ? 'bg-white/40 backdrop-blur-xl border-b border-white/20' : 'bg-white border-b border-slate-100'}`}>
                <div className="flex items-center gap-3">
                    <div className={`w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow-xl relative overflow-hidden group cursor-pointer ${userMode === 'parent' ? 'bg-indigo-600' : activeProfile.color}`}>
                        {userMode === 'parent' ? <UserCircle size={24} /> : activeProfile.photo ? <img src={activeProfile.photo} className="w-full h-full object-cover" /> : <span className="font-black text-sm">{activeProfile.initial}</span>}
                    </div>
                    <div>
                        <span className="font-black text-base tracking-tight block leading-none text-slate-800 uppercase italic">
                            {userMode === 'parent' ? '保護者モード' : activeProfile.name}
                        </span>
                        <span className="text-[7px] font-black text-slate-400 subtitle uppercase tracking-[0.2em] mt-1 block">
                            {userMode === 'parent' ? 'FAMILY ADMIN' : `LV.${activeProfile.level} PREMIUM USER`}
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    {userMode === 'parent' ? (
                        <div className="flex items-center gap-1.5 bg-slate-100/90 backdrop-blur-md p-1.5 rounded-full border border-white/50">
                            {profiles.map(p => (
                                <button
                                    key={p.id} onClick={() => setActiveChildId(p.id)}
                                    className={`w-9 h-9 rounded-full flex items-center justify-center text-[10px] font-black transition-all overflow-hidden ${activeChildId === p.id ? `${p.color} text-white shadow-lg scale-110` : 'bg-slate-200 text-slate-400 opacity-60'}`}
                                >
                                    {p.photo ? <img src={p.photo} className="w-full h-full object-cover" /> : p.initial}
                                </button>
                            ))}
                            <div className="w-[1px] h-6 bg-slate-300 mx-1" />
                            <button
                                onClick={() => { setUserMode('child'); setView('list'); }}
                                className="w-10 h-10 flex flex-col items-center justify-center bg-indigo-600 text-white rounded-full shadow-lg hover:rotate-6 transition-all"
                            >
                                <ChevronLeft size={16} />
                                <span className="text-[4px] font-bold uppercase mt-0.5">戻る</span>
                            </button>
                        </div>
                    ) : (
                        deviceRole === 'parent' && (
                            <button
                                onClick={() => setUserMode('parent')}
                                className="w-14 h-14 bg-slate-900 border-2 border-slate-700 text-white rounded-[24px] shadow-2xl flex items-center justify-center hover:scale-105 active:scale-95 transition-all"
                            >
                                <Lock size={20} />
                            </button>
                        )
                    )}
                </div>
            </nav>

            {/* --- Main Contents --- */}
            <main className={`p-6 ${view === 'report' ? 'print:p-0' : ''}`}>
                <AnimatePresence mode="wait">
                    {view === 'settings' ? (
                        <motion.div key="settings" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="pb-32 px-2">
                            <div className="text-center mb-8">
                                <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-600 rounded-full text-[10px] font-black shadow-sm mb-4">
                                    <Settings2 size={16} /> APP SETTINGS
                                </div>
                                <h2 className="text-3xl font-black tracking-tighter italic text-slate-800 mb-2">せってい</h2>
                                <DachinMascot mode="peek" position="bottom-left" actionTrigger={dachinAction} costume={activeCostume} mascotMessage={mascotMessage} />
                            </div>

                            <div className={`${activeWallpaper ? 'bg-white/10 border-white/20' : 'bg-white border-slate-50 shadow-xl'} rounded-[40px] p-6 backdrop-blur-xl border space-y-6`}>
                                <div className="space-y-4">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2 italic">{userMode === 'parent' ? '基本設定' : 'せってい'}</p>
                                    <div className="grid grid-cols-2 gap-3">
                                        <button
                                            onClick={() => setProfiles(profiles.map(p => p.id === activeChildId ? { ...p, gender: 'boy' } : p))}
                                            className={`py-6 rounded-[28px] flex flex-col items-center gap-1 transition-all ${activeProfile.gender === 'boy' ? 'bg-indigo-600 text-white shadow-lg italic' : 'bg-slate-50 text-slate-400'}`}
                                        >
                                            <span className="text-xs font-black text-center">男の子</span>
                                        </button>
                                        <button
                                            onClick={() => setProfiles(profiles.map(p => p.id === activeChildId ? { ...p, gender: 'girl' } : p))}
                                            className={`py-6 rounded-[28px] flex flex-col items-center gap-1 transition-all ${activeProfile.gender === 'girl' ? 'bg-rose-500 text-white shadow-lg italic' : 'bg-slate-50 text-slate-400'}`}
                                        >
                                            <span className="text-xs font-black text-center">女の子</span>
                                        </button>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3 p-1 bg-slate-100 rounded-[28px]">
                                        <button
                                            onClick={() => setProfiles(profiles.map(p => p.id === activeChildId ? { ...p, readingLevel: 'none' } : p))}
                                            className={`py-4 rounded-[24px] text-[10px] font-black transition-all ${activeProfile.readingLevel === 'none' ? 'bg-white text-rose-500 shadow-sm' : 'text-slate-400'}`}
                                        >
                                            よめない
                                        </button>
                                        <button
                                            onClick={() => setProfiles(profiles.map(p => p.id === activeChildId ? { ...p, readingLevel: 'some' } : p))}
                                            className={`py-4 rounded-[24px] text-[10px] font-black transition-all ${activeProfile.readingLevel === 'some' ? 'bg-slate-800 text-white shadow-lg' : 'text-slate-400'}`}
                                        >
                                            よめる
                                        </button>
                                    </div>
                                </div>

                                {userMode === 'parent' && (
                                    <div className="space-y-4 pt-4 border-t border-slate-100">
                                        <div className="flex items-center justify-between p-4 bg-indigo-50 rounded-2xl border border-indigo-100 italic">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-indigo-600"><Share2 size={20} /></div>
                                                <div>
                                                    <span className="font-black text-slate-700 text-sm">家族と同期する</span>
                                                    <p className="text-[8px] font-bold text-indigo-400 uppercase tracking-widest">Connect with Family</p>
                                                </div>
                                            </div>
                                            <button onClick={handleSync} className="bg-indigo-600 text-white px-5 py-2 rounded-xl text-[10px] font-black italic shadow-md border-none active:scale-95">{isSyncing ? '同期中...' : '今すぐ同期'}</button>
                                        </div>

                                        <div className="p-4 bg-slate-900 rounded-3xl text-white">
                                            <div className="flex items-center justify-between mb-4">
                                                <div className="flex items-center gap-3">
                                                    <ShieldCheck size={20} className="text-emerald-400" />
                                                    <span className="text-sm font-black italic tracking-tighter">端末の役割設定</span>
                                                </div>
                                                <span className={`px-3 py-1 rounded-full text-[8px] font-black uppercase ${deviceRole === 'parent' ? 'bg-indigo-500' : 'bg-emerald-500'}`}>{deviceRole === 'parent' ? '保護者端末' : '子供用端末'}</span>
                                            </div>
                                            <p className="text-[9px] text-slate-400 leading-relaxed mb-4 px-1 italic">
                                                「子供用端末」に設定すると、このスマホでは保護者モードへの切り替えボタンが完全に消えます。
                                            </p>
                                            <div className="grid grid-cols-2 gap-2">
                                                <button onClick={() => setDeviceRole('parent')} className={`py-3 rounded-xl text-[10px] font-black border-none transition-all ${deviceRole === 'parent' ? 'bg-white text-slate-900' : 'bg-slate-800 text-slate-500'}`}>保護者端末</button>
                                                <button onClick={() => { if (confirm('子供用端末に切り替えますか？')) { setDeviceRole('child'); setUserMode('child'); setView('list'); } }} className={`py-3 rounded-xl text-[10px] font-black border-none transition-all ${deviceRole === 'child' ? 'bg-emerald-500 text-white' : 'bg-slate-800 text-slate-500'}`}>子供用端末</button>
                                            </div>
                                        </div>

                                        <button onClick={() => setShowCustomPricingModal(true)} className="w-full flex items-center justify-between p-4 bg-slate-50 rounded-2xl border-none active:scale-95 transition-all">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600"><Coins size={20} /></div>
                                                <span className="font-black text-slate-700 text-sm">お手伝い価格の設定</span>
                                            </div>
                                            <ChevronRight size={16} className="text-slate-300" />
                                        </button>

                                        <button onClick={() => setShowQRModal(true)} className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl border-2 border-indigo-100 active:scale-95 transition-all">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-indigo-600 shadow-sm"><QrCode size={20} /></div>
                                                <div>
                                                    <span className="font-black text-slate-700 text-sm block">家族を招待</span>
                                                    <span className="text-[8px] font-bold text-indigo-400 uppercase tracking-widest">QR Code</span>
                                                </div>
                                            </div>
                                            <ChevronRight size={16} className="text-indigo-300" />
                                        </button>
                                    </div>
                                )}

                                <div className="space-y-4 pt-4 border-t border-slate-100">
                                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600"><Palette size={20} /></div>
                                            <span className="font-black text-slate-700 text-sm">テーマ (Rich Mode)</span>
                                        </div>
                                        <button onClick={() => setTheme(theme === 'minimal' ? 'rich' : 'minimal')} className={`w-12 h-6 rounded-full transition-all relative ${theme === 'rich' ? 'bg-indigo-600' : 'bg-slate-300'} border-none`}>
                                            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${theme === 'rich' ? 'right-1' : 'left-1'}`} />
                                        </button>
                                    </div>

                                    {userMode === 'parent' && (
                                        <button onClick={() => setView('report' as ViewMode)} className="w-full flex items-center justify-between p-4 bg-slate-50 rounded-2xl border-none active:scale-95 transition-all">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600"><FileText size={20} /></div>
                                                <span className="font-black text-slate-700 text-sm">レポート出力</span>
                                            </div>
                                            <ArrowRight size={18} className="text-slate-300" />
                                        </button>
                                    )}

                                    <div className="pt-2">
                                        <button
                                            onClick={() => {
                                                if (confirm('初期状態に戻しますか？')) {
                                                    localStorage.clear();
                                                    window.location.reload();
                                                }
                                            }}
                                            className="w-full py-4 text-rose-500 font-black text-xs uppercase tracking-widest border-2 border-rose-50 rounded-2xl active:bg-rose-50 transition-all bg-transparent"
                                        >
                                            RESET ALL DATA
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8 text-center">
                                <button onClick={() => setView('list' as ViewMode)} className="text-slate-400 font-black text-xs italic uppercase tracking-widest">← 戻る</button>
                            </div>
                        </motion.div>
                    ) : view === 'analysis' ? (
                        <motion.div key="analysis" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="space-y-12 pb-32">
                            <div className="flex justify-between items-end mb-12 px-2">
                                <div>
                                    <h2 className="text-4xl font-black tracking-tighter italic uppercase text-slate-800">{userMode === 'parent' ? '収支分析' : t('ぶんせき', 'ぶんせき')}</h2>
                                    <div className="flex items-center gap-3 mt-3">
                                        <div className="bg-indigo-600 text-white px-3 py-1 rounded-full text-[10px] font-black italic shadow-lg">LV.{activeProfile.level}</div>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Efficiency: Level Up in {100 - activeProfile.exp} XP</p>
                                    </div>
                                </div>
                                <div className="w-16 h-16 bg-white rounded-3xl flex items-center justify-center text-indigo-600 shadow-xl border border-slate-50">
                                    <BarChart3 size={32} />
                                </div>
                            </div>

                            {/* Summary Cards */}
                            <div className="grid grid-cols-2 gap-6">
                                <div className={`${activeWallpaper ? 'bg-white/10 border-white/20' : 'bg-white'} p-10 rounded-[50px] shadow-2xl border-none backdrop-blur-xl`}>
                                    <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-500 mb-6"><TrendingUp size={28} /></div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 italic">今月のプラス</p>
                                    <p className="text-3xl font-black italic tracking-tighter text-slate-800">¥{records.filter(r => r.childId === activeChildId && r.type !== 'expense' && r.date.startsWith(new Date().toISOString().slice(0, 7))).reduce((acc: number, r: AppRecord) => acc + r.amount, 0).toLocaleString()}</p>
                                </div>
                                <div className={`${activeWallpaper ? 'bg-white/10 border-white/20' : 'bg-white'} p-10 rounded-[50px] shadow-2xl border-none backdrop-blur-xl`}>
                                    <div className="w-14 h-14 bg-rose-50 rounded-2xl flex items-center justify-center text-rose-500 mb-6"><ShoppingBag size={28} /></div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 italic">今月のマイナス</p>
                                    <p className="text-3xl font-black italic tracking-tighter text-slate-800">¥{records.filter(r => r.childId === activeChildId && r.type === 'expense' && r.date.startsWith(new Date().toISOString().slice(0, 7))).reduce((acc: number, r: AppRecord) => acc + r.amount, 0).toLocaleString()}</p>
                                </div>
                            </div>

                            {/* Chart Area - Trend */}
                            <div className={`${activeWallpaper ? 'bg-slate-900/40 border-white/10' : 'bg-slate-900'} rounded-[64px] p-12 shadow-[0_40px_80px_rgba(0,0,0,0.3)] relative overflow-hidden group backdrop-blur-xl border`}>
                                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -mr-32 -mt-32" />
                                <div className="relative z-10">
                                    <div className="flex justify-between items-center mb-10">
                                        <h3 className="text-2xl font-black italic text-white tracking-tight">貯金の推移</h3>
                                        <div className="flex gap-2">
                                            <span className="w-3 h-3 rounded-full bg-indigo-500" />
                                            <span className="w-3 h-3 rounded-full bg-slate-700" />
                                        </div>
                                    </div>

                                    {/* Simple Custom Line Chart */}
                                    <div className="h-48 w-full flex items-end gap-1 px-2 relative">
                                        {(() => {
                                            const childRecs = records.filter(r => r.childId === activeChildId).sort((a, b) => a.date.localeCompare(b.date));
                                            const last7Days = [...Array(7)].map((_, i) => {
                                                const d = new Date();
                                                d.setDate(d.getDate() - (6 - i));
                                                return d.toISOString().split('T')[0];
                                            });

                                            let runningBal = activeProfile.balance - childRecs.reduce((acc: number, r: AppRecord) => acc + (r.type === 'expense' ? -r.amount : r.amount), 0);
                                            const dataPoints: number[] = [];

                                            // Pre-calculate balances per day
                                            const dayMap = new Map<string, number>();
                                            childRecs.forEach(r => {
                                                dayMap.set(r.date, (dayMap.get(r.date) || 0) + (r.type === 'expense' ? -r.amount : r.amount));
                                            });

                                            // We need to find the balance at the start of the 7-day window
                                            const startDate = last7Days[0];
                                            let balAtStart = runningBal;
                                            childRecs.forEach(r => {
                                                if (r.date < startDate) balAtStart += (r.type === 'expense' ? -r.amount : r.amount);
                                            });

                                            let currentBal = balAtStart;
                                            const pts = last7Days.map(date => {
                                                currentBal += (dayMap.get(date) || 0);
                                                return currentBal;
                                            });

                                            const maxVal = Math.max(...pts, 1000);
                                            const minVal = Math.min(...pts, 0);
                                            const range = maxVal - minVal;

                                            return pts.map((val, i) => (
                                                <div key={i} className="flex-1 flex flex-col items-center group/item gap-3">
                                                    <div className="relative w-full flex flex-col justify-end h-32">
                                                        <motion.div
                                                            initial={{ height: 0 }} animate={{ height: `${((val - minVal) / (range || 1)) * 100}%` }}
                                                            className="w-full bg-gradient-to-t from-indigo-600 to-indigo-400 rounded-2xl shadow-[0_0_20px_rgba(79,70,229,0.3)] relative overflow-hidden"
                                                        >
                                                            <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.1)_50%,transparent_75%)] bg-[length:20px_20px] animate-[mesh_3s_linear_infinite]" />
                                                        </motion.div>
                                                        <div className="absolute -top-10 left-1/2 -translate-x-1/2 opacity-0 group-hover/item:opacity-100 transition-opacity whitespace-nowrap bg-white text-slate-900 px-3 py-1 rounded-full text-[10px] font-black shadow-xl">¥{val.toLocaleString()}</div>
                                                    </div>
                                                    <span className="text-[10px] font-black text-slate-500 uppercase">{last7Days[i].slice(8, 10)}</span>
                                                </div>
                                            ));
                                        })()}
                                    </div>
                                </div>
                            </div>

                            {/* Category Breakdown */}
                            <div className="bg-white rounded-[64px] p-12 shadow-2xl border-none">
                                <div className="flex justify-between items-center mb-12">
                                    <h3 className="text-2xl font-black italic text-slate-800 tracking-tight">がんばったこと別</h3>
                                    <PieChart className="text-indigo-600" />
                                </div>
                                <div className="space-y-6">
                                    {(() => {
                                        const catMap = records.filter(r => r.childId === activeChildId && r.type !== 'expense').reduce((acc: Record<string, number>, r: AppRecord) => {
                                            acc[r.category] = (acc[r.category] || 0) + r.amount;
                                            return acc;
                                        }, {} as Record<string, number>);
                                        const total = Object.values(catMap).reduce((acc: number, val: number) => acc + val, 0);
                                        return Object.entries(catMap).sort((a, b) => b[1] - a[1]).map(([name, val], i) => (
                                            <div key={name} className="space-y-3">
                                                <div className="flex justify-between text-sm font-black italic">
                                                    <span className="text-slate-800">{name}</span>
                                                    <span className="text-indigo-600">¥{val.toLocaleString()} ({Math.round((val / total) * 100)}%)</span>
                                                </div>
                                                <div className="h-4 w-full bg-slate-100 rounded-full overflow-hidden">
                                                    <motion.div
                                                        initial={{ width: 0 }} animate={{ width: `${(val / total) * 100}%` }}
                                                        className={`h-full ${['bg-amber-400', 'bg-indigo-500', 'bg-rose-400', 'bg-emerald-400'][i % 4]} rounded-full shadow-lg`}
                                                    />
                                                </div>
                                            </div>
                                        ));
                                    })()}
                                </div>
                            </div>

                            {/* Premium Advanced Analytics */}
                            {isPremium ? (
                                <>
                                    {/* Yearly Trend Graph */}
                                    <div className="bg-white rounded-[64px] p-12 shadow-2xl border-none">
                                        <div className="flex justify-between items-center mb-10">
                                            <div>
                                                <h3 className="text-2xl font-black italic text-slate-800 tracking-tight">年間推移グラフ</h3>
                                                <p className="text-xs text-slate-400 mt-2">過去12ヶ月の貯金額の変化</p>
                                            </div>
                                            <PremiumBadge />
                                        </div>
                                        <div className="h-64 w-full flex items-end gap-2 px-4">
                                            {(() => {
                                                const last12Months = [...Array(12)].map((_, i) => {
                                                    const d = new Date();
                                                    d.setMonth(d.getMonth() - (11 - i));
                                                    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
                                                });

                                                const monthlyData = last12Months.map(month => {
                                                    const monthRecords = records.filter(r =>
                                                        r.childId === activeChildId && r.date.startsWith(month)
                                                    );
                                                    const income = monthRecords.filter(r => r.type !== 'expense').reduce((acc, r) => acc + r.amount, 0);
                                                    const expense = monthRecords.filter(r => r.type === 'expense').reduce((acc, r) => acc + r.amount, 0);
                                                    return { month, income, expense, net: income - expense };
                                                });

                                                const maxVal = Math.max(...monthlyData.map(d => Math.max(d.income, d.expense)), 1000);

                                                return monthlyData.map((data, i) => (
                                                    <div key={i} className="flex-1 flex flex-col items-center gap-2 group/month">
                                                        <div className="relative w-full flex flex-col justify-end h-48 gap-1">
                                                            {/* Income Bar */}
                                                            <motion.div
                                                                initial={{ height: 0 }}
                                                                animate={{ height: `${(data.income / maxVal) * 100}%` }}
                                                                className="w-full bg-amber-400 rounded-t-lg"
                                                            />
                                                            {/* Expense Bar */}
                                                            <motion.div
                                                                initial={{ height: 0 }}
                                                                animate={{ height: `${(data.expense / maxVal) * 100}%` }}
                                                                className="w-full bg-rose-400 rounded-t-lg"
                                                            />
                                                            <div className="absolute -top-16 left-1/2 -translate-x-1/2 opacity-0 group-hover/month:opacity-100 transition-opacity bg-slate-900 text-white px-3 py-2 rounded-lg text-xs font-black shadow-xl whitespace-nowrap z-10">
                                                                <div>収入: ¥{data.income.toLocaleString()}</div>
                                                                <div>支出: ¥{data.expense.toLocaleString()}</div>
                                                                <div className="border-t border-white/20 mt-1 pt-1">純額: ¥{data.net.toLocaleString()}</div>
                                                            </div>
                                                        </div>
                                                        <span className="text-[9px] font-black text-slate-400">{data.month.slice(5)}月</span>
                                                    </div>
                                                ));
                                            })()}
                                        </div>
                                        <div className="flex justify-center gap-6 mt-8">
                                            <div className="flex items-center gap-2">
                                                <div className="w-4 h-4 bg-amber-400 rounded"></div>
                                                <span className="text-xs font-black text-slate-600">収入</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <div className="w-4 h-4 bg-rose-400 rounded"></div>
                                                <span className="text-xs font-black text-slate-600">支出</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Completion Rate Analysis */}
                                    <div className="bg-slate-900 rounded-[64px] p-12 shadow-2xl">
                                        <div className="flex justify-between items-center mb-10">
                                            <div>
                                                <h3 className="text-2xl font-black italic text-white tracking-tight">お手伝い完了率</h3>
                                                <p className="text-xs text-slate-400 mt-2">過去4週間の達成状況</p>
                                            </div>
                                            <PremiumBadge />
                                        </div>
                                        <div className="grid grid-cols-4 gap-6">
                                            {(() => {
                                                const last4Weeks = [...Array(4)].map((_, i) => {
                                                    const weekStart = new Date();
                                                    weekStart.setDate(weekStart.getDate() - (weekStart.getDay() || 7) - (3 - i) * 7);
                                                    const weekEnd = new Date(weekStart);
                                                    weekEnd.setDate(weekEnd.getDate() + 6);

                                                    const weekRecords = records.filter(r => {
                                                        const rDate = new Date(r.date);
                                                        return r.childId === activeChildId &&
                                                            r.type === 'chore' &&
                                                            rDate >= weekStart &&
                                                            rDate <= weekEnd;
                                                    });

                                                    const completed = weekRecords.length;
                                                    const target = 7; // 1日1回目標
                                                    const rate = Math.min(Math.round((completed / target) * 100), 100);

                                                    return { week: i + 1, completed, target, rate };
                                                });

                                                return last4Weeks.map((data, i) => (
                                                    <div key={i} className="text-center">
                                                        <div className="relative w-24 h-24 mx-auto mb-4">
                                                            <svg className="transform -rotate-90 w-24 h-24">
                                                                <circle cx="48" cy="48" r="40" stroke="rgba(255,255,255,0.1)" strokeWidth="8" fill="none" />
                                                                <motion.circle
                                                                    initial={{ strokeDashoffset: 251 }}
                                                                    animate={{ strokeDashoffset: 251 - (251 * data.rate) / 100 }}
                                                                    cx="48" cy="48" r="40"
                                                                    stroke="#fbbf24"
                                                                    strokeWidth="8"
                                                                    fill="none"
                                                                    strokeDasharray="251"
                                                                    strokeLinecap="round"
                                                                />
                                                            </svg>
                                                            <div className="absolute inset-0 flex items-center justify-center">
                                                                <span className="text-2xl font-black text-white">{data.rate}%</span>
                                                            </div>
                                                        </div>
                                                        <p className="text-xs font-black text-slate-400">第{data.week}週</p>
                                                        <p className="text-xs text-slate-500 mt-1">{data.completed}/{data.target}回</p>
                                                    </div>
                                                ));
                                            })()}
                                        </div>
                                    </div>

                                    {/* Income/Expense Balance */}
                                    <div className="bg-white rounded-[64px] p-12 shadow-2xl border-none">
                                        <div className="flex justify-between items-center mb-10">
                                            <div>
                                                <h3 className="text-2xl font-black italic text-slate-800 tracking-tight">収支バランス分析</h3>
                                                <p className="text-xs text-slate-400 mt-2">全期間の収入と支出の内訳</p>
                                            </div>
                                            <PremiumBadge />
                                        </div>
                                        <div className="grid grid-cols-2 gap-8">
                                            {/* Income Breakdown */}
                                            <div>
                                                <h4 className="text-lg font-black text-slate-700 mb-6">収入の内訳</h4>
                                                <div className="space-y-4">
                                                    {(() => {
                                                        const incomeByCategory = records
                                                            .filter(r => r.childId === activeChildId && r.type !== 'expense')
                                                            .reduce((acc, r) => {
                                                                acc[r.category] = (acc[r.category] || 0) + r.amount;
                                                                return acc;
                                                            }, {} as Record<string, number>);

                                                        const totalIncome = Object.values(incomeByCategory).reduce((acc, val) => acc + val, 0);

                                                        return Object.entries(incomeByCategory)
                                                            .sort((a, b) => b[1] - a[1])
                                                            .map(([category, amount], i) => (
                                                                <div key={category}>
                                                                    <div className="flex justify-between text-sm font-black mb-2">
                                                                        <span className="text-slate-700">{category}</span>
                                                                        <span className="text-amber-600">¥{amount.toLocaleString()}</span>
                                                                    </div>
                                                                    <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                                                                        <motion.div
                                                                            initial={{ width: 0 }}
                                                                            animate={{ width: `${(amount / totalIncome) * 100}%` }}
                                                                            className="h-full bg-amber-400 rounded-full"
                                                                        />
                                                                    </div>
                                                                </div>
                                                            ));
                                                    })()}
                                                </div>
                                            </div>

                                            {/* Expense Breakdown */}
                                            <div>
                                                <h4 className="text-lg font-black text-slate-700 mb-6">支出の内訳</h4>
                                                <div className="space-y-4">
                                                    {(() => {
                                                        const expenseByCategory = records
                                                            .filter(r => r.childId === activeChildId && r.type === 'expense')
                                                            .reduce((acc, r) => {
                                                                acc[r.category] = (acc[r.category] || 0) + r.amount;
                                                                return acc;
                                                            }, {} as Record<string, number>);

                                                        const totalExpense = Object.values(expenseByCategory).reduce((acc, val) => acc + val, 0);

                                                        if (totalExpense === 0) {
                                                            return <p className="text-sm text-slate-400 italic">まだ支出がありません</p>;
                                                        }

                                                        return Object.entries(expenseByCategory)
                                                            .sort((a, b) => b[1] - a[1])
                                                            .map(([category, amount]) => (
                                                                <div key={category}>
                                                                    <div className="flex justify-between text-sm font-black mb-2">
                                                                        <span className="text-slate-700">{category}</span>
                                                                        <span className="text-rose-600">¥{amount.toLocaleString()}</span>
                                                                    </div>
                                                                    <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                                                                        <motion.div
                                                                            initial={{ width: 0 }}
                                                                            animate={{ width: `${(amount / totalExpense) * 100}%` }}
                                                                            className="h-full bg-rose-400 rounded-full"
                                                                        />
                                                                    </div>
                                                                </div>
                                                            ));
                                                    })()}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <PremiumFeatureLock
                                    featureName="高度な分析"
                                    description="年間推移グラフ、完了率分析、収支バランスなど、さらに詳しい統計情報を確認できます"
                                />
                            )}
                        </motion.div>
                    ) : view === 'report' ? (
                        <motion.div key="report" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="pb-32">
                            <button onClick={() => setView('settings')} className="flex items-center gap-2 mb-8 text-slate-400 font-black tracking-widest text-xs print:hidden"><ChevronLeft size={20} />設定へもどる</button>

                            <div className="bg-white rounded-[40px] shadow-2xl overflow-hidden report-frame max-w-2xl mx-auto">
                                <div className="text-center space-y-4 mb-12">
                                    <div className="inline-block px-4 py-1 bg-indigo-600 text-white text-[10px] font-black italic rounded-full uppercase tracking-widest">Growth Certificate</div>
                                    <h2 className="text-5xl font-black italic tracking-tighter text-slate-800">{new Date().getMonth() + 1}月の せいちょうほうこく書</h2>
                                    <div className="h-1 w-24 bg-indigo-100 mx-auto rounded-full" />
                                </div>

                                <div className="flex items-center justify-between mb-12 p-8 bg-slate-50 rounded-[32px]">
                                    <div className="flex items-center gap-6">
                                        <div className={`w-20 h-20 rounded-3xl ${activeProfile.color} flex items-center justify-center text-white text-3xl font-black shadow-lg`}>
                                            {activeProfile.initial}
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Family Member</p>
                                            <h3 className="text-3xl font-black italic text-slate-800">{activeProfile.name}</h3>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="bg-slate-900 text-white px-5 py-2 rounded-2xl text-xl font-black italic shadow-xl inline-block">LV.{activeProfile.level}</div>
                                        <p className="text-[10px] font-black text-slate-400 mt-2 uppercase">Character Progress</p>
                                    </div>
                                </div>

                                <div className="space-y-10 px-4">
                                    <div className="grid grid-cols-2 gap-8">
                                        <div className="space-y-2">
                                            <p className="text-xs font-black text-slate-400 uppercase tracking-widest italic">今月の ごほうび合計</p>
                                            <p className="text-5xl font-black italic tracking-tighter text-indigo-600">
                                                ¥{records.filter(r => r.childId === activeChildId && r.type !== 'expense' && r.date.startsWith(new Date().toISOString().slice(0, 7))).reduce((acc: number, r: AppRecord) => acc + r.amount, 0).toLocaleString()}
                                            </p>
                                        </div>
                                        <div className="space-y-2 text-right">
                                            <p className="text-xs font-black text-slate-400 uppercase tracking-widest italic">完了した お手伝い</p>
                                            <p className="text-5xl font-black italic tracking-tighter text-slate-800">
                                                {records.filter(r => r.childId === activeChildId && r.type === 'chore' && r.date.startsWith(new Date().toISOString().slice(0, 7))).length} <span className="text-2xl">回</span>
                                            </p>
                                        </div>
                                    </div>

                                    <div className="border-t border-slate-100 pt-10">
                                        <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 italic text-center">いちばん がんばったこと</p>
                                        <div className="grid grid-cols-1 gap-4">
                                            {(() => {
                                                const catMap = records.filter(r => r.childId === activeChildId && r.type === 'chore' && r.date.startsWith(new Date().toISOString().slice(0, 7))).reduce((acc: Record<string, number>, r: AppRecord) => {
                                                    acc[r.category] = (acc[r.category] || 0) + 1;
                                                    return acc;
                                                }, {} as Record<string, number>);
                                                const sorted = Object.entries(catMap).sort((a, b) => b[1] - a[1]);
                                                if (sorted.length === 0) return <p className="text-center text-slate-300 italic">データがありません</p>;
                                                return sorted.slice(0, 3).map(([name, count], i) => (
                                                    <div key={name} className="flex items-center justify-between p-6 bg-slate-50/50 rounded-2xl">
                                                        <div className="flex items-center gap-4">
                                                            <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-xs font-black italic text-indigo-600 shadow-sm">{i + 1}</div>
                                                            <span className="font-black italic text-slate-700">{name}</span>
                                                        </div>
                                                        <span className="font-black italic text-slate-800">{count}回 完了</span>
                                                    </div>
                                                ));
                                            })()}
                                        </div>
                                    </div>

                                    <div className="bg-indigo-50/50 p-8 rounded-[32px] border-2 border-dashed border-indigo-100 relative">
                                        <div className="flex items-start gap-6">
                                            <img src="/dachin.png" className="w-20 h-20 object-contain drop-shadow-lg" />
                                            <div>
                                                <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2 italic">Dachin's Message</p>
                                                <p className="text-sm font-black italic leading-relaxed text-slate-700">
                                                    こん月もたくさん がんばったね！{activeProfile.name}の おかげで おうちが ぴかぴかだよ。レベル{activeProfile.level}に なって、さらに ヒーローに ちかづいたね！
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="pt-8 border-t border-slate-100">
                                        <div className="flex justify-between items-end">
                                            <div className="flex-1 mr-8 border-b-2 border-slate-100 pb-2">
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 italic">Parent's Message</p>
                                                <div className="h-12" />
                                            </div>
                                            <div className="w-32 h-32 rounded-full border-4 border-rose-100 flex items-center justify-center text-rose-200 opacity-50 relative">
                                                <Star size={48} fill="currentColor" />
                                                <div className="absolute inset-0 flex items-center justify-center text-[10px] font-black uppercase tracking-tighter rotate-12">Certification<br />Stamp</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-12 flex justify-center gap-4 print:hidden">
                                <button
                                    onClick={() => window.print()}
                                    className="flex items-center gap-3 px-10 py-5 bg-slate-900 text-white rounded-full font-black italic shadow-2xl hover:scale-105 active:scale-95 transition-all print-btn"
                                >
                                    <FileText size={20} />
                                    印刷してプレゼントする
                                </button>
                            </div>
                        </motion.div>
                    ) : view === 'shop' ? (
                        <motion.div key="shop" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                            <div className="text-center mb-10">
                                <button onClick={() => setView('list')} className="flex items-center gap-2 mb-6 text-slate-400 font-black tracking-widest text-xs border-none bg-transparent hover:text-slate-600"><ChevronLeft size={20} />もどる</button>
                                <h2 className="text-5xl font-black tracking-tighter italic text-slate-800 uppercase mb-2">おダチンくんショップ</h2>
                                <DachinMascot mode="jump" position="bottom-right" actionTrigger={dachinAction} costume={activeCostume} mascotMessage={mascotMessage} />
                            </div>

                            {/* Subscription Plan Selector (Dev/Testing) */}
                            <div className="mb-8 px-4">
                                <div className={`${activeWallpaper ? 'bg-white/10 border-white/20' : 'bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200'} rounded-3xl p-6 border-2 backdrop-blur-xl`}>
                                    <h3 className="text-sm font-black text-amber-900 mb-4">プラン選択（テスト用）</h3>
                                    <div className="grid grid-cols-2 gap-3">
                                        {[
                                            { id: 'free', label: '無料', color: 'bg-slate-500' },
                                            { id: 'light', label: 'ライト', color: 'bg-blue-500' },
                                            { id: 'premium_onetime', label: 'プレミアム買切', color: 'bg-purple-500' },
                                            { id: 'premium_subscription', label: 'プレミアムサブスク', color: 'bg-gradient-to-r from-purple-600 to-pink-600' }
                                        ].map(plan => (
                                            <button
                                                key={plan.id}
                                                onClick={() => {
                                                    setSubscriptionPlan(plan.id as any);
                                                    localStorage.setItem('subscriptionPlan', plan.id);
                                                }}
                                                className={`py-3 rounded-2xl text-white text-[10px] font-black uppercase tracking-wider border-none active:scale-95 transition-all ${plan.color} ${subscriptionPlan === plan.id ? 'ring-4 ring-amber-400' : ''}`}
                                            >
                                                {plan.label}
                                                {subscriptionPlan === plan.id && ' ✓'}
                                            </button>
                                        ))}
                                    </div>
                                    <p className="text-[10px] text-amber-700 mt-3 text-center">
                                        現在: <span className="font-black">{
                                            subscriptionPlan === 'free' ? '無料プラン' :
                                                subscriptionPlan === 'light' ? 'ライトプラン' :
                                                    subscriptionPlan === 'premium_onetime' ? 'プレミアム（買切）' :
                                                        'プレミアム（サブスク）'
                                        }</span>
                                    </p>
                                    <p className="text-[8px] text-amber-600/60 mt-1 text-center font-bold">
                                        ※プレミアム（サブスク）は全てのアイテムが使い放題になります
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-12 pb-32">
                                {/* Wallpapers Section */}
                                <section>
                                    <div className="flex items-center gap-3 mb-6 px-4">
                                        <Palette size={20} className="text-indigo-600" />
                                        <h3 className="font-black italic text-slate-800 tracking-tight">ネオン壁紙（きせかえ）</h3>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4 px-2">
                                        {[
                                            { id: 'wp_neon_sparkle', title: 'キラキラ演出', price: '¥320', image: '/wallpaper_sparkle.png' },
                                            { id: 'wp_neon_ghost', title: 'おばけのきせかえ', price: '¥240', image: '/wallpaper_ghost.png' },
                                            { id: 'wp_neon_king', title: 'おうさまセット', price: '¥500', image: '/wallpaper_king.png' },
                                            { id: 'wp_neon_verified', title: 'ネオン・おダチンくん', price: '¥160', image: '/wallpaper_verified.png' },
                                        ].map((item) => {
                                            // Premium subscription users own all wallpapers
                                            const isOwned = subscriptionPlan === 'premium_subscription' || purchasedWallpapers.includes(item.id);
                                            const isActive = activeWallpaper === item.image;
                                            return (
                                                <div key={item.id} className={`${activeWallpaper ? 'bg-white/10 border-white/20' : 'bg-white border-transparent'} rounded-[40px] overflow-hidden shadow-xl border-2 transition-all p-3 backdrop-blur-xl ${isActive ? 'border-indigo-600 ring-2 ring-indigo-600/20' : ''}`}>
                                                    <div className="aspect-[4/5] rounded-[32px] overflow-hidden mb-4 relative shadow-inner bg-gradient-to-br from-indigo-100 to-purple-100">
                                                        <img
                                                            src={item.image}
                                                            className="w-full h-full object-cover"
                                                            alt={item.title}
                                                            onError={(e) => {
                                                                e.currentTarget.style.display = 'none';
                                                                const parent = e.currentTarget.parentElement;
                                                                if (parent) {
                                                                    const fallback = document.createElement('div');
                                                                    fallback.className = 'w-full h-full flex items-center justify-center text-slate-400 text-xs font-bold';
                                                                    fallback.textContent = '画像読込中...';
                                                                    parent.appendChild(fallback);
                                                                }
                                                            }}
                                                        />
                                                        {isOwned && (
                                                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-[2px]">
                                                                <span className="bg-indigo-600 text-white px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest">GET!</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="px-2 pb-2">
                                                        <p className="font-black text-[12px] italic text-slate-800 mb-3 truncate">{item.title}</p>
                                                        {isOwned ? (
                                                            <button
                                                                onClick={() => {
                                                                    const newWallpaper = isActive ? null : item.image!;
                                                                    setActiveWallpaper(newWallpaper);
                                                                    localStorage.setItem('activeWallpaper', newWallpaper || '');
                                                                }}
                                                                className={`w-full py-3 rounded-2xl text-[8px] font-black uppercase tracking-widest border-none ${isActive ? 'bg-rose-500 text-white' : 'bg-slate-900 text-white'}`}
                                                            >
                                                                {isActive ? 'はずす' : 'つかう'}
                                                            </button>
                                                        ) : (
                                                            <button
                                                                onClick={() => {
                                                                    const itemPrice = parseInt(item.price.replace('¥', ''));

                                                                    if (userMode === 'parent') {
                                                                        // Parent Flow: OS Purchase
                                                                        const confirmMessage = `${item.title}を ${item.price} で購入しますか？\n(保護者のApple Pay / Google Payでの決済になります)`;
                                                                        if (confirm(confirmMessage)) {
                                                                            // Simulate OS Purchase Flow
                                                                            setIsSyncing(true);
                                                                            setTimeout(() => {
                                                                                setIsSyncing(false);
                                                                                setPurchasedWallpapers([...purchasedWallpapers, item.id]);
                                                                                showMascotMessage('決済完了！家族全員で使えるようになったよ！');
                                                                            }, 2000);
                                                                        }
                                                                    } else {
                                                                        // Child Flow: Deduct from allowance
                                                                        if (activeProfile.balance < itemPrice) {
                                                                            showMascotMessage('おかねが たりないよ！がんばっておてつだいしよう！');
                                                                            return;
                                                                        }
                                                                        if (confirm(`${item.title}を おこづかい(¥${itemPrice})で かいますか？`)) {
                                                                            setProfiles(profiles.map(p => p.id === activeChildId ? { ...p, balance: p.balance - itemPrice } : p));
                                                                            setPurchasedWallpapers([...purchasedWallpapers, item.id]);
                                                                            showMascotMessage('わーい！かったよ！さっそく かざってみよう！');
                                                                        }
                                                                    }
                                                                }}
                                                                className="w-full py-3 bg-indigo-600 text-white rounded-2xl text-[8px] font-black tracking-widest uppercase shadow-lg active:scale-95 border-none"
                                                            >
                                                                買う {item.price}
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </section>

                                {/* Other Items */}
                                <section>
                                    <div className="flex items-center gap-3 mb-6 px-4">
                                        <Sparkles size={20} className="text-amber-500" />
                                        <h3 className="font-black italic text-slate-800 tracking-tight">スペシャルアイテム</h3>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4 px-2">
                                        {[
                                            {
                                                id: 'item_particle',
                                                title: 'パーティクル演出',
                                                price: '¥160',
                                                preview: (
                                                    <div className="relative w-full h-full bg-slate-900 rounded-[24px] overflow-hidden flex items-center justify-center">
                                                        {[...Array(5)].map((_, j) => (
                                                            <motion.div
                                                                key={j}
                                                                animate={{ opacity: [0, 1, 0], scale: [0.5, 1, 0.5], y: [10, -10, 10] }}
                                                                transition={{ duration: 2, repeat: Infinity, delay: j * 0.4 }}
                                                                className="absolute text-amber-300"
                                                                style={{ left: `${20 + j * 15}%`, top: `${30 + (j % 3) * 20}%` }}
                                                            >
                                                                <Star size={12} fill="currentColor" />
                                                            </motion.div>
                                                        ))}
                                                        <Sparkles size={32} className="text-white/20" />
                                                    </div>
                                                )
                                            },
                                            {
                                                id: 'item_costume_gold',
                                                title: '黄金おダチンくん',
                                                price: '¥240',
                                                preview: (
                                                    <div className="relative w-full h-full bg-gradient-to-br from-amber-100 to-amber-200 rounded-[24px] overflow-hidden flex items-center justify-center">
                                                        <img
                                                            src="/dachin.png"
                                                            className="w-16 h-16 object-contain sepia-[0.8] saturate-[10] hue-rotate-[0deg] brightness-[1.1] contrast-[1.1] drop-shadow-lg"
                                                        />
                                                    </div>
                                                )
                                            },
                                            {
                                                id: 'item_interactive',
                                                title: 'リアクション機能',
                                                price: '¥200',
                                                preview: (
                                                    <div className="relative w-full h-full bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-[24px] overflow-hidden flex flex-col items-center justify-center">
                                                        <div className="relative">
                                                            <motion.img
                                                                src="/odachin.png"
                                                                className="w-14 h-14 object-contain"
                                                                animate={{
                                                                    scale: [1, 1.2, 0.9, 1.1, 1],
                                                                    rotate: [0, 5, -5, 0]
                                                                }}
                                                                transition={{ duration: 2, repeat: Infinity, times: [0, 0.2, 0.4, 0.6, 1] }}
                                                            />
                                                            <motion.div
                                                                animate={{
                                                                    scale: [0, 1.2, 0],
                                                                    opacity: [0, 1, 0],
                                                                    x: [10, 20, 30],
                                                                    y: [-10, -20, -30]
                                                                }}
                                                                transition={{ duration: 2, repeat: Infinity }}
                                                                className="absolute -top-2 -right-2 text-indigo-600 font-black text-[10px] italic"
                                                            >
                                                                PUN!
                                                            </motion.div>
                                                        </div>
                                                        <motion.div
                                                            animate={{
                                                                y: [10, 0, 10],
                                                                opacity: [0.4, 1, 0.4]
                                                            }}
                                                            transition={{ duration: 2, repeat: Infinity }}
                                                            className="mt-1 flex items-center gap-1 bg-white/80 backdrop-blur-sm px-2 py-0.5 rounded-full shadow-sm"
                                                        >
                                                            <Pointer size={10} className="text-indigo-600" />
                                                            <span className="text-[7px] font-black text-indigo-600 uppercase">Tap me!</span>
                                                        </motion.div>
                                                    </div>
                                                )
                                            },
                                        ].map((item, i) => {
                                            const isOwned = subscriptionPlan === 'premium_subscription' || purchasedItems.includes(item.id);
                                            const isActive = item.id === 'item_particle' ? activeParticles :
                                                item.id === 'item_interactive' ? activeInteractive :
                                                    activeCostume === item.id;

                                            return (
                                                <div key={item.id} className={`${activeWallpaper ? 'bg-white/20 border-white/40' : 'bg-white'} p-6 rounded-[48px] shadow-2xl text-center flex flex-col items-center group cursor-pointer hover:translate-y-[-4px] transition-all backdrop-blur-2xl border-2 shadow-none`}>
                                                    <div className="w-full aspect-square mb-6 relative">
                                                        {item.preview}
                                                        {isOwned && (
                                                            <div className="absolute -top-2 -right-2 bg-green-500 text-white w-8 h-8 rounded-full flex items-center justify-center text-[12px] font-black shadow-lg animate-bounce border-2 border-white z-10">✓</div>
                                                        )}
                                                    </div>
                                                    <p className={`font-black text-sm mb-4 italic drop-shadow-sm ${activeWallpaper ? 'text-white' : 'text-slate-800'}`}>{item.title}</p>
                                                    {isOwned ? (
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                triggerDachin();
                                                                if (item.id === 'item_particle') {
                                                                    const next = !activeParticles;
                                                                    setActiveParticles(next);
                                                                    localStorage.setItem('activeParticles', String(next));
                                                                    // MASCOT SPEECH INSTEAD OF ALERT
                                                                    if (next) showMascotMessage('キラキラ演出をオンにしたよ！きれいだね✨');
                                                                } else if (item.id === 'item_interactive') {
                                                                    const next = !activeInteractive;
                                                                    setActiveInteractive(next);
                                                                    localStorage.setItem('activeInteractive', String(next));
                                                                } else {
                                                                    const next = isActive ? null : item.id;
                                                                    setActiveCostume(next);
                                                                    localStorage.setItem('activeCostume', next || '');
                                                                }
                                                            }}
                                                            className={`w-full py-3 ${isActive ? 'bg-rose-500' : 'bg-indigo-600'} text-white rounded-full text-[10px] font-black tracking-[0.2em] uppercase shadow-xl border-none active:scale-95 transition-all`}
                                                        >
                                                            {isActive ? 'はずす' : 'つかう'}
                                                        </button>
                                                    ) : (
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                triggerDachin();
                                                                const itemPrice = parseInt(item.price.replace('¥', ''));

                                                                if (userMode === 'parent') {
                                                                    // Parent Flow: OS Purchase
                                                                    if (confirm(`${item.title}を ${item.price} で購入しますか？\n(保護者のApple Pay / Google Payでの決済になります)`)) {
                                                                        setIsSyncing(true);
                                                                        setTimeout(() => {
                                                                            setIsSyncing(false);
                                                                            const next = [...purchasedItems, item.id];
                                                                            setPurchasedItems(next);
                                                                            localStorage.setItem('purchasedItems', JSON.stringify(next));
                                                                            showMascotMessage('Google Payで買ったよ！みんなで使ってね！');
                                                                        }, 2000);
                                                                    }
                                                                } else {
                                                                    // Child Flow: Deduct from allowance
                                                                    if (activeProfile.balance < itemPrice) {
                                                                        showMascotMessage('おかねが たりないよ！がんばっておてつだいしよう！');
                                                                        return;
                                                                    }
                                                                    if (confirm(`${item.title}を おこづかい(¥${itemPrice})で かいますか？`)) {
                                                                        setProfiles(profiles.map(p => p.id === activeChildId ? { ...p, balance: p.balance - itemPrice } : p));
                                                                        const next = [...purchasedItems, item.id];
                                                                        setPurchasedItems(next);
                                                                        localStorage.setItem('purchasedItems', JSON.stringify(next));
                                                                        showMascotMessage('やったー！買ったよ！さっそく設定してね！');
                                                                    }
                                                                }
                                                            }}
                                                            className={`w-full py-3 ${activeWallpaper ? 'bg-slate-900/90' : 'bg-slate-900'} text-white rounded-full text-[10px] font-black tracking-[0.2em] uppercase shadow-xl border-none active:scale-95 transition-all`}
                                                        >
                                                            買う {item.price}
                                                        </button>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </section>
                            </div>
                        </motion.div>
                    ) : view === 'news' ? (
                        <div className="space-y-8 pb-32">
                            <div className="flex justify-between items-center mb-10">
                                <h2 className="text-4xl font-black tracking-tighter italic uppercase text-slate-800">{userMode === 'parent' ? '発見' : t('おしらせ', 'おしらせ')}</h2>
                                <div className="flex gap-2">
                                    {['すべて', 'おかね', 'ガイド', 'ヒント'].map(tag => (
                                        <span key={tag} className="px-3 py-1 bg-slate-100 rounded-full text-[10px] font-black text-slate-400 border border-slate-200">{tag}</span>
                                    ))}
                                </div>
                            </div>

                            {isFetchingNews ? (
                                <div className="space-y-8">
                                    {[1, 2, 3].map(i => (
                                        <div key={i} className="bg-white rounded-[50px] overflow-hidden shadow-xl animate-pulse">
                                            <div className="w-full h-56 bg-slate-100" />
                                            <div className="p-8 space-y-4">
                                                <div className="h-8 bg-slate-100 rounded-2xl w-3/4" />
                                                <div className="h-4 bg-slate-100 rounded-2xl w-full" />
                                                <div className="h-12 bg-slate-100 rounded-[24px] w-full mt-4" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                displayNews.map((item, idx) => (
                                    <React.Fragment key={item.id}>
                                        {/* --- Affiliate/PR Logic (Insert PR every 2 items for free users) --- */}
                                        {idx > 0 && idx % 2 === 0 && !isPremium && !premiumTier.startsWith('lite') && (
                                            idx % 4 === 0 ? (
                                                /* --- Amazon Style --- */
                                                <div className="bg-white rounded-[40px] overflow-hidden shadow-xl border-2 border-slate-100 p-8 relative group cursor-pointer hover:border-sky-300 transition-all">
                                                    <div className="absolute top-6 right-8 bg-sky-500 text-white px-3 py-1 rounded-full text-[9px] font-black italic shadow-md uppercase tracking-widest">Amazon</div>
                                                    <div className="flex gap-6 items-center">
                                                        <div className="w-28 h-28 bg-slate-50 rounded-3xl flex items-center justify-center flex-shrink-0 shadow-inner group-hover:scale-105 transition-transform">
                                                            <img src="https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=300&q=80" className="w-full h-full object-cover rounded-2xl" />
                                                        </div>
                                                        <div className="flex-1">
                                                            <div className="flex items-center gap-2 mb-2">
                                                                <Star size={12} className="text-amber-400 fill-amber-400" />
                                                                <Star size={12} className="text-amber-400 fill-amber-400" />
                                                                <Star size={12} className="text-amber-400 fill-amber-400" />
                                                                <Star size={12} className="text-amber-400 fill-amber-400" />
                                                                <Star size={12} className="text-slate-200 fill-slate-200" />
                                                            </div>
                                                            <h4 className="font-black text-base text-slate-800 leading-tight mb-2 italic">子供の自立を助ける！整理整頓ラベルセット</h4>
                                                            <p className="text-[14px] text-sky-600 font-black mb-3">¥1,280 <span className="text-[9px] text-slate-400 font-normal line-through ml-2">¥1,500</span></p>
                                                            <button className="px-6 py-2 bg-amber-400 text-slate-900 rounded-full text-[10px] font-black tracking-widest uppercase border-none hover:bg-amber-300 transition-colors">今すぐチェック</button>
                                                        </div>
                                                    </div>
                                                </div>
                                            ) : (
                                                /* --- Rakuten Style --- */
                                                <div className="bg-rose-50 rounded-[40px] overflow-hidden shadow-xl border-2 border-rose-100 p-8 relative group cursor-pointer hover:bg-white transition-all">
                                                    <div className="absolute top-6 right-8 bg-rose-600 text-white px-3 py-1 rounded-full text-[9px] font-black italic shadow-md uppercase tracking-widest">Rakuten</div>
                                                    <div className="flex gap-6 items-center">
                                                        <div className="w-28 h-28 bg-white rounded-3xl flex items-center justify-center flex-shrink-0 shadow-md group-hover:rotate-3 transition-transform">
                                                            <img src="https://images.unsplash.com/photo-1515488764276-beab7607c1e6?w=300&q=80" className="w-full h-full object-cover rounded-2xl" />
                                                        </div>
                                                        <div className="flex-1">
                                                            <div className="bg-rose-600 text-white text-[8px] font-black px-2 py-0.5 rounded inline-block mb-2">ポイント5倍</div>
                                                            <h4 className="font-black text-base text-slate-800 leading-tight mb-2">遊びながら学べる！知育ブロックDX</h4>
                                                            <p className="text-[14px] text-rose-600 font-black mb-3 italic">期間限定 10% OFFクーピン</p>
                                                            <button className="px-6 py-2 bg-rose-600 text-white rounded-full text-[10px] font-black tracking-widest uppercase border-none hover:bg-rose-500 shadow-lg transition-colors">楽天市場で見る</button>
                                                        </div>
                                                    </div>
                                                </div>
                                            )
                                        )}

                                        <div className="bg-white rounded-[50px] overflow-hidden shadow-2xl transition-all hover:scale-[1.01] relative group">
                                            <div className="relative">
                                                <img src={item.image} className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-700" />
                                                <div className="absolute top-6 left-6 flex gap-2">
                                                    <span className="px-4 py-2 bg-white/90 backdrop-blur-md rounded-2xl text-[10px] font-black text-slate-800 shadow-lg">{item.category}</span>
                                                    {item.isPremium && (
                                                        <span className="px-4 py-2 bg-indigo-600 text-white rounded-2xl text-[10px] font-black shadow-lg flex items-center gap-2"><Lock size={12} /> 会員限定</span>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="p-8">
                                                <h3 className="font-black text-2xl mb-4 italic leading-tight text-slate-800">{item.title}</h3>
                                                <p className="text-sm text-slate-500 font-bold mb-8 italic">{item.description}</p>
                                                <div className="flex gap-4">
                                                    <button
                                                        onClick={() => {
                                                            if (item.isPremium && !isPremium && !premiumTier.startsWith('lite')) {
                                                                setView('premium');
                                                            }
                                                        }}
                                                        className={`flex-1 py-5 rounded-[24px] text-xs font-black tracking-[0.3em] uppercase italic flex items-center justify-center gap-3 shadow-xl border-none transition-all active:scale-95 ${item.isPremium && !isPremium && !premiumTier.startsWith('lite') ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-indigo-600 text-white shadow-indigo-200 hover:bg-indigo-500'}`}
                                                    >
                                                        {item.isPremium && !isPremium && !premiumTier.startsWith('lite') ? 'ライト版で読む' : '詳しく見る'} <ArrowRight size={20} />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </React.Fragment>
                                ))
                            )}
                        </div>
                    ) : view === 'summary' && userMode === 'parent' ? (
                        <motion.div key="summary" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-8 pb-32">
                            <div className="text-center mb-10">
                                <h2 className="text-5xl font-black tracking-tighter italic text-slate-800 mb-3">今月のまとめ</h2>
                                <p className="text-sm font-black text-slate-400 tracking-widest uppercase">All Kids Summary · {getCurrentMonth()}</p>
                            </div>

                            <div className="space-y-6">
                                {profiles.map(profile => {
                                    const monthlyRecords = records.filter(r =>
                                        r.childId === profile.id &&
                                        r.date.startsWith(getCurrentMonth())
                                    );
                                    const earnings = monthlyRecords
                                        .filter(r => r.type !== 'expense')
                                        .reduce((sum, r) => sum + r.amount, 0);
                                    const expenses = monthlyRecords
                                        .filter(r => r.type === 'expense')
                                        .reduce((sum, r) => sum + r.amount, 0);
                                    const netEarnings = earnings - expenses;
                                    const choreCount = monthlyRecords
                                        .filter(r => r.type === 'chore')
                                        .length;

                                    return (
                                        <motion.div
                                            key={profile.id}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className={`${activeWallpaper ? 'bg-white/10 border-white/20 shadow-none' : 'bg-white shadow-xl'} rounded-[56px] p-8 hover:shadow-2xl transition-all border backdrop-blur-xl`}
                                        >
                                            <div className="flex items-center gap-4 mb-4">
                                                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg ${profile.color} overflow-hidden`}>
                                                    {profile.photo ? (
                                                        <img src={profile.photo} className="w-full h-full object-cover" alt={profile.name} />
                                                    ) : (
                                                        <span className="font-black text-xl">{profile.initial}</span>
                                                    )}
                                                </div>
                                                <div className="flex-1">
                                                    <h3 className="text-xl font-black italic tracking-tighter text-slate-800 leading-tight">{profile.name}</h3>
                                                    <div className="flex items-center gap-2 mt-0.5">
                                                        <span className="text-[9px] font-black text-slate-400 tracking-widest uppercase">LV.{profile.level}</span>
                                                        <div className="w-1 h-1 bg-slate-300 rounded-full" />
                                                        <span className="text-[9px] font-black text-indigo-600 tracking-widest uppercase">{profile.gender === 'boy' ? 'BOY' : 'GIRL'}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-3">
                                                <div className="bg-gradient-to-br from-indigo-50 to-indigo-100/50 rounded-3xl p-4">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <Wallet size={14} className="text-indigo-600" />
                                                        <p className="text-[8px] font-black text-indigo-300 uppercase tracking-widest italic">Balance</p>
                                                    </div>
                                                    <p className="text-2xl font-black tracking-tighter italic text-indigo-700">
                                                        ¥{netEarnings.toLocaleString()}
                                                    </p>
                                                </div>

                                                <div className="bg-gradient-to-br from-amber-50 to-amber-100/50 rounded-3xl p-4">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <Check size={14} className="text-amber-600" />
                                                        <p className="text-[8px] font-black text-amber-500 tracking-widest uppercase">Chore Done</p>
                                                    </div>
                                                    <p className="text-2xl font-black tracking-tighter italic text-amber-700">
                                                        {choreCount}<span className="text-[10px] ml-0.5">回</span>
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="mt-4 px-4 py-2 bg-rose-50 rounded-2xl flex items-center justify-between">
                                                <span className="text-[8px] font-black text-rose-500 tracking-widest uppercase">Goal Target</span>
                                                <p className="text-sm font-black tracking-tighter italic text-rose-600">
                                                    あと ¥{Math.max(0, profile.goalAmount - profile.balance).toLocaleString()}
                                                </p>
                                            </div>
                                        </motion.div>
                                    );
                                })}
                            </div>
                        </motion.div>
                    ) : view === 'premium' ? (
                        <motion.div key="premium" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="pb-32 px-2">
                            <div className="text-center mb-8">
                                <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-400 to-amber-500 text-white rounded-full text-[10px] font-black shadow-lg mb-4">
                                    <Crown size={16} /> PREMIUM UPGRADE
                                </div>
                                <h2 className="text-3xl font-black tracking-tighter italic text-slate-800 mb-2">プレミアムプラン</h2>
                                <p className="text-sm text-slate-500">
                                    お子様の成長をもっと楽しく！
                                </p>
                            </div>

                            {/* Mobile-Friendly Comparison (Replacement for Table) */}
                            <div className="bg-white rounded-[40px] p-6 shadow-xl mb-8 border border-slate-50">
                                <h3 className="text-lg font-black italic tracking-tighter text-slate-800 mb-6 text-center">機能比較</h3>
                                <div className="space-y-4">
                                    {[
                                        { name: 'お手伝い種類', free: '5種類', light: '10種類', premium: '無制限' },
                                        { name: '罰金機能', free: '✗', light: '固定¥10', premium: 'カスタム' },
                                        { name: 'カスタム報酬', free: '✗', light: '✗', premium: '✓' },
                                        { name: 'お子様登録', free: '2人', light: '2人', premium: '無制限' },
                                        { name: '利息機能', free: '✗', light: '✗', premium: '✓' },
                                        { name: '高度な分析', free: '✗', light: '✗', premium: '✓' },
                                        { name: '広告', free: 'あり', light: 'あり', premium: 'なし' },
                                    ].map((feature, i) => (
                                        <div key={i} className="flex items-center justify-between py-3 border-b border-slate-50 last:border-none">
                                            <span className="text-xs font-bold text-slate-500">{feature.name}</span>
                                            <div className="flex gap-3">
                                                <div className="text-center min-w-[50px]">
                                                    <p className="text-[7px] text-slate-300 font-bold uppercase mb-0.5">FREE</p>
                                                    <p className="text-[9px] text-slate-400 font-black italic">{feature.free}</p>
                                                </div>
                                                <div className="text-center min-w-[50px]">
                                                    <p className="text-[7px] text-indigo-300 font-bold uppercase mb-0.5">LITE</p>
                                                    <p className="text-[9px] text-indigo-600 font-black italic">{feature.light}</p>
                                                </div>
                                                <div className="text-center min-w-[50px]">
                                                    <p className="text-[7px] text-amber-300 font-bold uppercase mb-0.5">PRO</p>
                                                    <p className="text-xs text-amber-600 font-black italic">{feature.premium}</p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>


                            {/* Pricing Plans Mobile Grid */}
                            <div className="grid grid-cols-1 gap-4 mb-8">
                                {/* Lite Plan */}
                                <div className="bg-white rounded-[32px] p-6 shadow-lg border-2 border-slate-50">
                                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1 text-center">LITE PLAN</p>
                                    <div className="text-center mb-4">
                                        <span className="text-4xl font-black italic tracking-tighter text-slate-800">¥980</span>
                                        <p className="text-[9px] text-slate-400 mt-1 italic">一度の購入でずーっと使える</p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 mb-6">
                                        <button
                                            onClick={() => {
                                                setIsPremium(true); setPremiumTier('lite');
                                                localStorage.setItem('isPremium', 'true'); localStorage.setItem('premiumTier', 'lite');
                                                alert('ライト版（買い切り）を購入しました！'); setView('list');
                                            }}
                                            className="py-4 bg-slate-900 text-white rounded-2xl font-black text-xs shadow-lg active:scale-95 transition-all border-none"
                                        >
                                            買い切り<br />¥980
                                        </button>
                                        <button
                                            onClick={() => {
                                                setIsPremium(true); setPremiumTier('lite-monthly');
                                                localStorage.setItem('isPremium', 'true'); localStorage.setItem('premiumTier', 'lite-monthly');
                                                alert('ライト版（月額）に登録しました！'); setView('list');
                                            }}
                                            className="py-4 bg-slate-100 text-slate-600 rounded-2xl font-black text-xs active:scale-95 transition-all border-none"
                                        >
                                            月額<br />¥220/月
                                        </button>
                                    </div>
                                </div>

                                {/* Premium Plan */}
                                <div className="bg-white rounded-[32px] p-6 shadow-xl border-2 border-amber-400 relative overflow-hidden">
                                    <div className="absolute top-4 right-4 px-3 py-1 bg-amber-500 text-white rounded-full text-[8px] font-black shadow-lg">
                                        RECOMMENDED
                                    </div>
                                    <p className="text-[10px] font-black text-amber-200 uppercase tracking-widest mb-1 text-center font-italic">PREMIUM PRO</p>
                                    <div className="text-center mb-4">
                                        <span className="text-4xl font-black italic tracking-tighter text-slate-800">¥2,180</span>
                                        <p className="text-[9px] text-amber-500 mt-1 italic font-bold">全機能を無制限に開放</p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <button
                                            onClick={() => {
                                                setIsPremium(true); setPremiumTier('premium');
                                                localStorage.setItem('isPremium', 'true'); localStorage.setItem('premiumTier', 'premium');
                                                alert('プレミアム版を購入しました！'); setView('list');
                                            }}
                                            className="py-4 bg-amber-500 text-white rounded-2xl font-black text-xs shadow-lg active:scale-95 transition-all border-none"
                                        >
                                            買い切り<br />¥2,180
                                        </button>
                                        <button
                                            onClick={() => {
                                                setIsPremium(true); setPremiumTier('premium-monthly');
                                                localStorage.setItem('isPremium', 'true'); localStorage.setItem('premiumTier', 'premium-monthly');
                                                alert('プレミアム版（月額）に登録しました！'); setView('list');
                                            }}
                                            className="py-4 bg-slate-900 text-white rounded-2xl font-black text-xs active:scale-95 transition-all border-none"
                                        >
                                            月額<br />¥250/月
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={() => {
                                    setIsPremium(true)
                                    setPremiumTier('premium')
                                    localStorage.setItem('isPremium', 'true')
                                    localStorage.setItem('premiumTier', 'premium')
                                    alert('プレミアム版（買い切り）を購入しました！（デモ）\n¥2,180で永続的にすべての機能をご利用いただけます。')
                                    setView('list')
                                }}
                                className="w-full py-5 bg-amber-500 text-white rounded-full font-black shadow-xl hover:scale-105 transition-all border-none mb-3"
                            >
                                <div className="flex items-center justify-center gap-3">
                                    <Crown size={20} />
                                    買い切り ¥2,180
                                </div>
                            </button>

                            <button
                                onClick={() => {
                                    setIsPremium(true)
                                    setPremiumTier('premium-monthly')
                                    localStorage.setItem('isPremium', 'true')
                                    localStorage.setItem('premiumTier', 'premium-monthly')
                                    alert('プレミアム版（月額）に登録しました！（デモ）\n¥250/月でご利用いただけます。')
                                    setView('list')
                                }}
                                className="w-full py-4 bg-amber-100 text-amber-700 rounded-full font-black hover:bg-amber-200 transition-all border-none"
                            >
                                月額 ¥250/月
                            </button>
                            <div className="mt-12 text-center">
                                <button
                                    onClick={() => setView('list')}
                                    className="text-slate-400 font-black text-sm hover:text-slate-600 transition-colors"
                                >
                                    ← 戻る
                                </button>
                            </div>
                        </motion.div>
                    ) : view === 'history' ? (
                        <motion.div key="history" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="pb-32 px-2">
                            <div className="text-center mb-8">
                                <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-black shadow-sm mb-4">
                                    <List size={16} /> ACTIVITY HISTORY
                                </div>
                                <h2 className="text-3xl font-black tracking-tighter italic text-slate-800 mb-2">まとめ画面</h2>
                            </div>

                            <div className="space-y-3">
                                {sortedRecords.map((r, i) => (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                                        key={r.id} className="bg-white p-4 rounded-3xl flex justify-between items-center shadow-sm border border-slate-50 relative overflow-hidden"
                                    >
                                        <div className={`absolute left-0 top-0 bottom-0 w-1 ${r.type === 'income' ? 'bg-amber-400' : r.type === 'expense' ? 'bg-rose-500' : 'bg-indigo-600'}`} />
                                        <div className="flex items-center gap-3 pl-2">
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${r.type === 'income' ? 'bg-amber-50 text-amber-600' : r.type === 'expense' ? 'bg-rose-50 text-rose-500' : 'bg-indigo-50 text-indigo-600'}`}>
                                                {r.type === 'income' ? <HandCoins size={20} /> : r.type === 'expense' ? <ShoppingBag size={20} /> : <Check size={20} />}
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-black text-slate-800 leading-tight">{r.title}</h4>
                                                <p className="text-[8px] font-bold text-slate-400">{r.date.replace(/-/g, '/')}</p>
                                            </div>
                                        </div>
                                        <p className={`font-black text-lg tracking-tighter italic ${r.type === 'income' ? 'text-amber-600' : r.type === 'expense' ? 'text-rose-600' : 'text-indigo-700'}`}>
                                            {r.type === 'expense' ? '-' : '+'}¥{r.amount.toLocaleString()}
                                        </p>
                                    </motion.div>
                                ))}
                            </div>

                            <div className="mt-8 text-center">
                                <button onClick={() => setView('list')} className="text-slate-400 font-black text-xs">← 戻る</button>
                            </div>
                        </motion.div>
                    ) : (view as any) === 'settings' ? (
                        <motion.div key="settings" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="pb-32 px-2">
                            <div className="text-center mb-8">
                                <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-50 text-slate-600 rounded-full text-[10px] font-black shadow-sm mb-4">
                                    <Menu size={16} /> SETTINGS
                                </div>
                                <h2 className="text-3xl font-black tracking-tighter italic text-slate-800 mb-2">設定</h2>
                            </div>

                            {/* Feedback Button (Top Visibility) */}
                            <div className="mb-6 px-2">
                                <a
                                    href="https://forms.gle/vV6iNUZMaJ1ohoT29"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="block w-full py-4 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-2xl font-black text-center shadow-lg active:scale-95 transition-all no-underline"
                                >
                                    <div className="flex items-center justify-center gap-3">
                                        <MessageSquareHeart size={20} />
                                        <span>ご意見・ご感想を送る</span>
                                    </div>
                                </a>
                                <p className="text-[10px] text-slate-400 text-center mt-2 font-bold">皆様の声でアプリがより良くなります！</p>
                            </div>

                            <div className="space-y-4">
                                {/* Current Plan Display */}
                                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="text-lg font-black text-slate-800">現在のプラン</h3>
                                        {subscriptionPlan.startsWith('premium') ? (
                                            <div className="flex items-center gap-2 px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-xs font-black">
                                                <Crown size={14} /> PREMIUM
                                            </div>
                                        ) : subscriptionPlan === 'light' ? (
                                            <div className="flex items-center gap-2 px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-black">
                                                <Sparkles size={14} /> LIGHT
                                            </div>
                                        ) : (
                                            <div className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-black">
                                                FREE
                                            </div>
                                        )}
                                    </div>
                                    <p className="text-sm text-slate-600">
                                        {subscriptionPlan.startsWith('premium')
                                            ? 'すべての機能をご利用いただけます'
                                            : subscriptionPlan === 'light'
                                                ? '10種類のお手伝い + 罰金機能が使えます'
                                                : '5種類のお手伝いが使えます'}
                                    </p>
                                </div>

                                {/* Plan Upgrade Options */}
                                {!subscriptionPlan.startsWith('premium') && (
                                    <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-6 rounded-3xl shadow-lg border border-amber-200">
                                        <h3 className="text-xl font-black text-slate-800 mb-4 flex items-center gap-2">
                                            <Crown size={24} className="text-amber-500" />
                                            プランをアップグレード
                                        </h3>

                                        <div className="space-y-3">
                                            {subscriptionPlan === 'free' && (
                                                <button
                                                    onClick={() => {
                                                        setSubscriptionPlan('light');
                                                        localStorage.setItem('subscriptionPlan', 'light');
                                                        alert('LITEプランにアップグレードしました！（デモ）\n罰金機能と10種類のお手伝いが使えるようになりました。');
                                                    }}
                                                    className="w-full p-4 bg-indigo-500 text-white rounded-2xl font-black shadow-lg hover:scale-[1.02] active:scale-95 transition-all border-none"
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <div className="text-left">
                                                            <p className="text-lg">LITE プラン</p>
                                                            <p className="text-xs opacity-80">罰金機能 + 10種類のお手伝い</p>
                                                        </div>
                                                        <p className="text-2xl">無料</p>
                                                    </div>
                                                </button>
                                            )}

                                            <button
                                                onClick={() => {
                                                    setSubscriptionPlan('premium_onetime');
                                                    localStorage.setItem('subscriptionPlan', 'premium_onetime');
                                                    alert('PREMIUMプラン（買い切り）にアップグレードしました！（デモ）\n¥2,180ですべての機能が永続的に使えます。');
                                                }}
                                                className="w-full p-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-2xl font-black shadow-lg hover:scale-[1.02] active:scale-95 transition-all border-none"
                                            >
                                                <div className="flex items-center justify-between">
                                                    <div className="text-left">
                                                        <p className="text-lg flex items-center gap-2">
                                                            <Crown size={20} /> PREMIUM（買い切り）
                                                        </p>
                                                        <p className="text-xs opacity-90">カスタム報酬・罰金 + 全機能</p>
                                                    </div>
                                                    <p className="text-2xl">¥2,180</p>
                                                </div>
                                            </button>

                                            <button
                                                onClick={() => {
                                                    setSubscriptionPlan('premium_subscription');
                                                    localStorage.setItem('subscriptionPlan', 'premium_subscription');
                                                    alert('PREMIUMプラン（月額）にアップグレードしました！（デモ）\n¥250/月ですべての機能が使えます。');
                                                }}
                                                className="w-full p-4 bg-amber-100 text-amber-700 rounded-2xl font-black hover:bg-amber-200 transition-all border-none"
                                            >
                                                <div className="flex items-center justify-between">
                                                    <div className="text-left">
                                                        <p className="text-lg">PREMIUM（月額）</p>
                                                        <p className="text-xs opacity-80">カスタム報酬・罰金 + 全機能</p>
                                                    </div>
                                                    <p className="text-xl">¥250/月</p>
                                                </div>
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {/* Other Settings */}
                                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                                    <h3 className="text-lg font-black text-slate-800 mb-4">その他の設定</h3>
                                    <div className="space-y-3">
                                        <button
                                            onClick={() => setShowCustomPricingModal(true)}
                                            className="w-full p-4 bg-slate-50 hover:bg-slate-100 rounded-2xl font-black text-slate-700 transition-all border-none text-left flex items-center justify-between"
                                        >
                                            <span>お手伝い価格の設定</span>
                                            <ChevronRight size={20} />
                                        </button>

                                        {/* Feedback Section */}
                                        <div className="mt-2 pt-2 border-t border-slate-100">
                                            <a
                                                href="https://forms.gle/vV6iNUZMaJ1ohoT29"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="w-full p-4 bg-indigo-50 hover:bg-indigo-100 rounded-2xl font-black text-indigo-700 transition-all border-none text-left flex items-center justify-between no-underline"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <MessageSquareHeart size={20} />
                                                    <span>ご意見・ご感想を送る</span>
                                                </div>
                                                <ExternalLink size={16} className="opacity-50" />
                                            </a>
                                            <p className="text-[10px] text-slate-400 mt-2 px-2 leading-relaxed">
                                                より良いアプリにするため、皆様の声をお聞かせください。<br />
                                                機能のリクエストもお待ちしています！
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8 text-center">
                                <button onClick={() => setView('list')} className="text-slate-400 font-black text-xs">← 戻る</button>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>

                            {/* Character Progress Area */}
                            <div className={`${activeWallpaper ? 'bg-white/5 border-white/20' : 'bg-white/30 border-white/40'} backdrop-blur-xl p-8 rounded-[56px] mb-10 shadow-none border relative overflow-hidden group`}>
                                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-indigo-100 transition-colors" />
                                <div className="relative z-10 flex items-center justify-between">
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-3">
                                            <div className="bg-slate-900 text-white px-4 py-1.5 rounded-full text-[12px] font-black italic shadow-lg">LV.{activeProfile.level}</div>
                                            <h3 className="text-2xl font-black italic text-slate-800 tracking-tighter uppercase">{activeProfile.name}</h3>
                                        </div>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">Character Growth</p>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-3xl font-black italic text-indigo-600 tracking-tighter mb-1">{activeProfile.exp}%</div>
                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">NEXT LV: {100 - activeProfile.exp} XP</p>
                                    </div>
                                </div>
                                <div className="mt-8 h-4 w-full bg-slate-100 rounded-full overflow-hidden shadow-inner p-1">
                                    <motion.div initial={{ width: 0 }} animate={{ width: `${activeProfile.exp}%` }} className="h-full bg-gradient-to-r from-indigo-500 to-indigo-400 rounded-full shadow-lg" />
                                </div>
                            </div>

                            {/* O-DACHIN-KUN ADVICE */}
                            <div className="flex items-center gap-6 mb-12">
                                <DachinMascot mode="float" actionTrigger={dachinAction} costume={activeCostume} mascotMessage={mascotMessage} mood={mascotMood} />
                                <div className={`${activeWallpaper ? 'bg-white/5 border-white/20' : 'bg-white/20 border-white/30'} backdrop-blur-xl p-8 rounded-[40px] relative flex-1 border shadow-none`}>
                                    <div className={`absolute left-[-12px] top-10 w-0 h-0 border-t-[12px] border-t-transparent border-b-[12px] border-b-transparent border-r-[12px] ${activeWallpaper ? 'border-r-white/5' : 'border-r-white/20'}`} />
                                    <p className="text-[14px] font-black text-slate-900 leading-relaxed italic tracking-tight">
                                        {userMode === 'parent'
                                            ? (progressPercent >= 100
                                                ? `おめでとう！${activeProfile.name}くんは 目標を達成しました！`
                                                : `${activeProfile.name}くんは、${activeProfile.goal}まで あと¥${remainingAmount.toLocaleString()} です！`)
                                            : (progressPercent >= 100
                                                ? t('やったね！ごーる たっせいだよ！おめでとう！', 'やったね！ごーる たっせいだよ！おめでとう！')
                                                : t(`${activeProfile.name}！${activeProfile.goal}まで あと¥${remainingAmount.toLocaleString()} だよ！`, `${activeProfile.name}！${activeProfile.goal}まで あと¥${remainingAmount.toLocaleString()} だよ！`))}
                                    </p>
                                </div>
                            </div>

                            {/* Balance Card - MOBILE OPTIMIZED */}
                            <div className={`${theme === 'rich' ? (activeWallpaper ? 'bg-indigo-900/40 border-white/10' : 'bg-gradient-to-br from-indigo-700/60 via-indigo-600/50 to-indigo-800/60 shadow-xl') : 'bg-white/40 shadow-lg'} backdrop-blur-xl border rounded-[40px] p-6 mb-6 relative overflow-hidden group shadow-none`}>
                                <div className="absolute top-0 right-0 p-4 opacity-10">
                                    <Wallet size={80} className="rotate-12" />
                                </div>

                                <div className="relative z-10">
                                    <div className="mb-6">
                                        <p className={`text-[10px] font-black uppercase tracking-[0.3em] mb-2 ${theme === 'rich' ? 'text-indigo-200' : 'text-slate-400'}`}>
                                            {userMode === 'parent' ? 'CURRENT BALANCE' : t('いまの ちょきん', 'いまの ちょきん')}
                                        </p>
                                        <div className="text-5xl font-black tracking-tighter flex items-baseline leading-none">
                                            <span className={`text-xl font-bold mr-1 ${theme === 'rich' ? 'opacity-50 text-indigo-100' : 'opacity-30 text-slate-400'}`}>¥</span>
                                            {activeProfile.balance.toLocaleString()}
                                        </div>
                                    </div>

                                    <div className={`w-full ${theme === 'rich' ? (activeWallpaper ? 'bg-white/5' : 'bg-white/10') : 'bg-white/30'} rounded-3xl p-5 backdrop-blur-2xl border border-white/10`}>
                                        <div className="flex justify-between items-end mb-4">
                                            <div className="text-left font-black">
                                                <p className={`text-[8px] font-black uppercase tracking-[0.2em] mb-1 ${theme === 'rich' ? 'text-indigo-200/80' : 'text-slate-400'}`}>
                                                    {userMode === 'parent' ? 'GOAL' : t('ごーる', 'ごーる')}
                                                </p>
                                                <h3 className={`text-xl italic tracking-tighter leading-tight ${theme === 'rich' ? 'text-white' : 'text-slate-800'}`}>{activeProfile.goal}</h3>
                                            </div>
                                            <div className="text-right font-black">
                                                <p className={`text-[8px] font-black uppercase tracking-[0.2em] mb-1 ${theme === 'rich' ? 'text-indigo-200/80' : 'text-slate-400'}`}>
                                                    {progressPercent >= 100 ? (userMode === 'parent' ? 'DONE!' : 'やったね！') : 'REMAINING'}
                                                </p>
                                                <p className={`text-2xl tracking-tighter italic ${theme === 'rich' ? (progressPercent >= 100 ? 'text-amber-300' : 'text-rose-300') : (progressPercent >= 100 ? 'text-amber-500' : 'text-rose-500')}`}>
                                                    {progressPercent >= 100 ? 'GOAL!' : `¥${remainingAmount.toLocaleString()}`}
                                                </p>
                                            </div>
                                        </div>

                                        <div className={`h-6 w-full ${theme === 'rich' ? 'bg-black/20' : 'bg-slate-200'} rounded-full overflow-hidden relative p-1`}>
                                            <motion.div
                                                initial={{ width: 0 }} animate={{ width: `${progressPercent}%` }}
                                                className="h-full bg-gradient-to-r from-indigo-400 via-rose-400 to-amber-300 rounded-full shadow-lg"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* History Quick Access */}
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="font-black text-xl uppercase tracking-tighter italic text-slate-800">
                                    {userMode === 'parent' ? 'RECENT ACTIVITY' : t('がんばりの きろく', 'がんばりの きろく')}
                                </h2>
                                <button onClick={() => setView('history')} className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-4 py-2 rounded-full border-none">VIEW ALL</button>
                            </div>

                            {/* Quick Records (Top 3) */}
                            <div className="space-y-3 mb-10">
                                {sortedRecords.slice(0, 3).map((r, i) => (
                                    <div key={r.id} className={`${activeWallpaper ? 'bg-white/5 border-white/10 shadow-none' : 'bg-white/20 border-white/20 shadow-sm'} backdrop-blur-lg p-4 rounded-3xl flex justify-between items-center border`}>
                                        <div className="flex items-center gap-3">
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${r.type === 'income' ? 'bg-amber-50 text-amber-600' : r.type === 'expense' ? 'bg-rose-50 text-rose-500' : 'bg-indigo-50 text-indigo-600'}`}>
                                                {r.type === 'income' ? <HandCoins size={20} /> : <Check size={20} />}
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-black text-slate-800 leading-tight">{r.title}</h4>
                                                <p className="text-[8px] font-bold text-slate-400">{r.date.replace(/-/g, '/')}</p>
                                            </div>
                                        </div>
                                        <p className={`font-black text-lg tracking-tighter italic ${r.type === 'income' ? 'text-amber-600' : r.type === 'expense' ? 'text-rose-600' : 'text-indigo-700'}`}>
                                            ¥{r.amount.toLocaleString()}
                                        </p>
                                    </div>
                                ))}

                                {/* Native Ad Inserted in List */}
                                {!isPremium && <NativeAd type="list-item" />}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* --- Custom Pricing Modal --- */}
                <AnimatePresence>
                    {showCustomPricingModal && (
                        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-6">
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowCustomPricingModal(false)} className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" />
                            <motion.div
                                initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
                                className="relative w-full max-w-2xl bg-white rounded-t-[48px] sm:rounded-[48px] shadow-3xl overflow-hidden flex flex-col max-h-[90vh]"
                            >
                                <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-20">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600"><Coins size={24} /></div>
                                        <div>
                                            <h3 className="text-2xl font-black italic text-slate-800">お手伝い価格の設定</h3>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{activeProfile.name}くんの報酬</p>
                                        </div>
                                    </div>
                                    <button onClick={() => setShowCustomPricingModal(false)} className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 border-none"><X size={20} /></button>
                                </div>

                                <div className="p-8 overflow-y-auto space-y-4">
                                    {categories.filter((_, idx) => {
                                        if (subscriptionPlan.startsWith('premium')) return true;
                                        if (subscriptionPlan === 'light') return idx < 10;
                                        return idx < 5;
                                    }).map((c) => {
                                        const currentAmount = activeProfile.customPricing?.[c.id] || c.reward;
                                        const currentPenalty = activeProfile.customPenalties?.[c.id] || (subscriptionPlan === 'free' ? 0 : 10);
                                        const isPenaltyEnabled = !subscriptionPlan.startsWith('free');
                                        const isPenaltyAdjustable = subscriptionPlan.startsWith('premium');

                                        // Plan-based limits
                                        const minPrice = subscriptionPlan === 'free' ? 10 : (subscriptionPlan === 'light' ? 1 : 0);
                                        const maxPrice = subscriptionPlan === 'free' ? 15 : (subscriptionPlan === 'light' ? 20 : 1000);
                                        const step = subscriptionPlan.startsWith('premium') ? 10 : 1;

                                        return (
                                            <div key={c.id} className="bg-slate-50 p-6 rounded-[32px] flex flex-col gap-4 group hover:bg-white hover:shadow-xl transition-all border border-slate-100">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-6">
                                                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${c.color} shadow-sm group-hover:rotate-6 transition-transform`}>{c.icon}</div>
                                                        <div className="flex flex-col">
                                                            <span className="font-black text-lg text-slate-800">{c.title}</span>
                                                            <span className="text-[8px] font-bold text-slate-400">
                                                                範囲: ¥{minPrice} 〜 ¥{maxPrice}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-2 gap-4">
                                                    {/* Reward Setting */}
                                                    <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
                                                        <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-2 italic">報酬 (Reward)</p>
                                                        <div className="flex items-center justify-between bg-slate-50 rounded-xl p-1">
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    const newVal = Math.max(minPrice, currentAmount - step);
                                                                    setProfiles(profiles.map(p => p.id === activeChildId ? { ...p, customPricing: { ...(p.customPricing || {}), [c.id]: newVal } } : p));
                                                                }}
                                                                className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-indigo-600 transition-colors border-none bg-transparent"
                                                            ><Minus size={14} /></button>
                                                            <div className="text-center font-black text-base italic text-slate-800">¥{currentAmount}</div>
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    const newVal = Math.min(maxPrice, currentAmount + step);
                                                                    setProfiles(profiles.map(p => p.id === activeChildId ? { ...p, customPricing: { ...(p.customPricing || {}), [c.id]: newVal } } : p));
                                                                }}
                                                                className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-indigo-600 transition-colors border-none bg-transparent"
                                                            ><Plus size={14} /></button>
                                                        </div>
                                                    </div>

                                                    {/* Penalty Setting */}
                                                    <div className={`p-4 rounded-2xl border ${isPenaltyEnabled ? 'bg-white border-slate-100 shadow-sm' : 'bg-slate-100 border-transparent opacity-40 hover:opacity-100 transition-opacity'}`}>
                                                        <div className="flex justify-between items-center mb-2">
                                                            <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest italic">罰金 (Penalty)</p>
                                                            {!isPenaltyEnabled && <span className="text-[7px] font-black bg-slate-200 px-1.5 py-0.5 rounded-full">LITEから</span>}
                                                        </div>
                                                        <div className={`flex items-center justify-between rounded-xl p-1 ${isPenaltyEnabled ? 'bg-rose-50' : 'bg-slate-200'}`}>
                                                            {isPenaltyAdjustable ? (
                                                                <>
                                                                    <button
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            const newVal = Math.max(0, currentPenalty - step);
                                                                            setProfiles(profiles.map(p => p.id === activeChildId ? { ...p, customPenalties: { ...(p.customPenalties || {}), [c.id]: newVal } } : p));
                                                                        }}
                                                                        className="w-8 h-8 flex items-center justify-center text-rose-300 hover:text-rose-600 transition-colors border-none bg-transparent"
                                                                    ><Minus size={14} /></button>
                                                                    <div className="text-center font-black text-base italic text-rose-700">¥{currentPenalty}</div>
                                                                    <button
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            const newVal = Math.min(maxPrice, currentPenalty + step);
                                                                            setProfiles(profiles.map(p => p.id === activeChildId ? { ...p, customPenalties: { ...(p.customPenalties || {}), [c.id]: newVal } } : p));
                                                                        }}
                                                                        className="w-8 h-8 flex items-center justify-center text-rose-300 hover:text-rose-600 transition-colors border-none bg-transparent"
                                                                    ><Plus size={14} /></button>
                                                                </>
                                                            ) : (
                                                                <div className="w-full text-center font-black text-base italic text-rose-700 py-1">
                                                                    {isPenaltyEnabled ? `-¥${currentPenalty}` : 'なし'}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                <div className="p-8 bg-slate-50 border-t border-slate-100">
                                    <button
                                        onClick={() => setShowCustomPricingModal(false)}
                                        className="w-full py-5 bg-slate-900 text-white rounded-full font-black shadow-xl hover:scale-[1.02] active:scale-95 transition-all border-none"
                                    >設定を保存</button>
                                    <p className="text-center text-[9px] text-slate-400 font-black uppercase tracking-widest mt-4 italic">Custom rewards will be applied to future records</p>
                                </div>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>
            </main >

            {/* --- Premium Action Bar --- */}
            <div className="fixed bottom-8 left-4 right-4 z-50 flex justify-center">
                <div className={`bg-white/10 backdrop-blur-3xl border border-white/20 rounded-[40px] p-2 flex items-center justify-between w-full max-w-2xl shadow-[0_20px_50px_rgba(0,0,0,0.3)] relative`}>
                    {(userMode === 'parent' ? [
                        { id: 'list', icon: <Home />, label: '記録' },
                        { id: 'summary', icon: <Users />, label: 'まとめ' },
                        { id: 'analysis', icon: <BarChart3 />, label: '分析' },
                        { id: 'add', isMain: true },
                        { id: 'shop', icon: <ShoppingBag />, label: 'ショップ' },
                        { id: 'news', icon: <Newspaper />, label: '発見' },
                        { id: 'settings', icon: <Menu />, label: '設定' },
                    ] : [
                        { id: 'list', icon: <Home />, label: 'きろく' },
                        { id: 'analysis', icon: <BarChart3 />, label: 'グラフ' },
                        { id: 'add', isMain: true },
                        { id: 'shop', icon: <ShoppingBag />, label: 'みせ' },
                        { id: 'settings', icon: <Menu />, label: 'せってい' },
                    ]).map((btn) => (
                        btn.isMain ? (
                            <div key="add" className="relative -mt-12 px-2">
                                <motion.button
                                    whileHover={{ scale: 1.1, rotate: 90 }}
                                    whileTap={{ scale: 0.9 }}
                                    onClick={() => { setShowAdd(true); resetAddFlow(); }}
                                    className="w-20 h-20 bg-gradient-to-tr from-cyan-400 to-blue-600 rounded-full flex items-center justify-center text-white shadow-[0_0_30px_rgba(34,197,255,0.6)] border-4 border-white active:scale-95 transition-all relative z-10"
                                >
                                    <Plus size={36} strokeWidth={3} />
                                </motion.button>
                                <span className={`absolute -bottom-6 left-1/2 -translate-x-1/2 text-[9px] font-black uppercase tracking-tighter ${activeWallpaper ? 'text-white/60' : 'text-slate-400'}`}>
                                    {userMode === 'parent' ? 'ADD' : 'プラス'}
                                </span>
                            </div>
                        ) : (
                            <button
                                key={btn.id}
                                onClick={() => setView(btn.id as any)}
                                className={`flex-1 py-1 flex flex-col items-center gap-1 transition-all rounded-2xl ${view === btn.id ? (activeWallpaper ? 'text-white' : 'text-indigo-600') : (activeWallpaper ? 'text-white/40' : 'text-slate-400')}`}
                            >
                                <div className={`p-2 rounded-xl transition-all ${view === btn.id ? (activeWallpaper ? 'bg-white/20' : 'bg-indigo-50') : ''}`}>
                                    {React.cloneElement(btn.icon as React.ReactElement, { size: 20, strokeWidth: view === btn.id ? 2.5 : 2 })}
                                </div>
                                <span className={`text-[8px] font-black tracking-tighter ${view === btn.id ? 'opacity-100' : 'opacity-60'}`}>{btn.label}</span>
                            </button>
                        )
                    ))}
                </div>
            </div>

            {/* --- Multiway Add Flow --- */}
            <AnimatePresence>
                {
                    showAdd && (
                        <div className="fixed inset-0 z-[60]">
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => { setShowAdd(false); resetAddFlow(); }} className="fixed inset-0 bg-slate-900/80 backdrop-blur-2xl" />
                            <motion.div
                                initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
                                className="fixed bottom-0 left-0 right-0 bg-white rounded-t-[72px] p-12 pb-24 shadow-3xl max-w-xl mx-auto overflow-y-auto max-h-[95vh]"
                            >
                                <div className="w-24 h-2 bg-slate-100 rounded-full mx-auto mb-16" />

                                <AnimatePresence mode="wait">
                                    {addFlow.step === 0 ? (
                                        <motion.div key="choice" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="space-y-8 pb-10">
                                            <h2 className="text-4xl font-black text-slate-800 tracking-tighter italic mb-10 text-center uppercase">なにを きろくする？</h2>
                                            <div className="grid grid-cols-3 gap-4">
                                                <button onClick={() => setAddFlow({ step: 1, type: 'chore' })} className="aspect-square bg-indigo-50 rounded-[48px] flex flex-col items-center justify-center gap-4 group hover:bg-indigo-600 transition-all shadow-xl shadow-indigo-100 border-none">
                                                    <div className="w-16 h-16 bg-white rounded-[24px] flex items-center justify-center text-indigo-600 shadow-xl group-hover:scale-110 transition-transform"><Check size={32} /></div>
                                                    <p className="font-black text-sm italic text-indigo-900 group-hover:text-white">おてつだい</p>
                                                </button>
                                                <button onClick={() => setAddFlow({ step: 1, type: 'income' })} className="aspect-square bg-amber-50 rounded-[48px] flex flex-col items-center justify-center gap-4 group hover:bg-amber-500 transition-all shadow-xl shadow-amber-100 border-none">
                                                    <div className="w-16 h-16 bg-white rounded-[24px] flex items-center justify-center text-amber-500 shadow-xl group-hover:scale-110 transition-transform"><Plus size={32} /></div>
                                                    <p className="font-black text-sm italic text-amber-900 group-hover:text-white">おかね</p>
                                                </button>
                                                <button onClick={() => setAddFlow({ step: 1, type: 'expense' })} className="aspect-square bg-rose-50 rounded-[48px] flex flex-col items-center justify-center gap-4 group hover:bg-rose-600 transition-all shadow-xl shadow-rose-100 border-none">
                                                    <div className="w-16 h-16 bg-white rounded-[24px] flex items-center justify-center text-rose-500 shadow-xl group-hover:scale-110 transition-transform"><ShoppingBag size={32} /></div>
                                                    <p className="font-black text-sm italic text-rose-900 group-hover:text-white">{userMode === 'parent' ? '出金' : 'もらう'}</p>
                                                </button>
                                            </div>
                                        </motion.div>
                                    ) : addFlow.step === 1 ? (
                                        addFlow.type === 'chore' ? (
                                            <motion.div key="chore-cat" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="pb-10">
                                                <button onClick={() => setAddFlow({ step: 0, type: null })} className="mb-10 text-slate-400 font-black text-xs flex items-center gap-2 italic uppercase tracking-widest border-none bg-transparent">
                                                    <ChevronLeft size={20} />もどる
                                                </button>
                                                <h2 className="text-4xl font-black text-slate-800 tracking-tighter italic mb-10">どれを がんばった？</h2>
                                                <div className="grid grid-cols-1 gap-5">
                                                    {categories.filter((_, idx) => {
                                                        if (premiumTier.startsWith('premium')) return true;
                                                        if (premiumTier.startsWith('lite')) return idx < 10;
                                                        return idx < 5;
                                                    }).map((c) => {
                                                        const rewardAmount = activeProfile.customPricing?.[c.id] || c.reward;
                                                        const penaltyAmount = activeProfile.customPenalties?.[c.id] || (subscriptionPlan === 'free' ? 0 : 10);
                                                        return (
                                                            <button
                                                                key={c.id}
                                                                onClick={() => {
                                                                    setTempData({ amount: rewardAmount, title: c.title, category: c.title, categoryId: c.id });
                                                                    setAddFlow({ ...addFlow, step: 2 });
                                                                }}
                                                                className="w-full flex items-center justify-between p-10 rounded-[56px] bg-slate-50 hover:bg-white hover:shadow-2xl hover:scale-[1.02] transition-all group border-none"
                                                            >
                                                                <div className="flex items-center gap-8">
                                                                    <div className={`w-24 h-24 rounded-[40px] flex items-center justify-center ${c.color} shadow-xl group-hover:rotate-12 transition-transform`}>{c.icon}</div>
                                                                    <p className="font-black text-3xl italic text-slate-800">{c.title}</p>
                                                                </div>
                                                                <div className="flex flex-col items-end gap-1">
                                                                    <p className="text-5xl font-black text-indigo-700 tracking-tighter">+¥{rewardAmount}</p>
                                                                    {!subscriptionPlan.startsWith('free') && (
                                                                        <p className="text-sm font-black text-rose-500 tracking-tighter">罰金: -¥{penaltyAmount}</p>
                                                                    )}
                                                                </div>
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            </motion.div>
                                        ) : (
                                            <motion.div key="income-details" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="pb-10">
                                                <button onClick={() => setAddFlow({ step: 0, type: null })} className="mb-10 text-slate-400 font-black text-xs flex items-center gap-2 italic uppercase tracking-widest border-none bg-transparent">
                                                    <ChevronLeft size={20} />もどる
                                                </button>
                                                <h2 className="text-4xl font-black text-slate-800 tracking-tighter italic mb-10 text-center uppercase">
                                                    {addFlow.type === 'expense' ? 'いくら もらう？' : 'いくら もらった？'}
                                                </h2>

                                                <div className="space-y-10">
                                                    <div className="relative">
                                                        <div className={`absolute left-10 top-1/2 -translate-y-1/2 ${addFlow.type === 'expense' ? 'text-rose-500' : 'text-amber-500'} pointer-events-none`}>
                                                            {addFlow.type === 'expense' ? <ShoppingBag size={44} /> : <Coins size={44} />}
                                                        </div>
                                                        <input
                                                            type="number"
                                                            value={tempData?.amount || ''}
                                                            placeholder="0"
                                                            className={`w-full p-12 pl-24 rounded-[50px] ${addFlow.type === 'expense' ? 'bg-rose-900 shadow-rose-200/50' : 'bg-slate-900'} text-white border-none outline-none font-black text-6xl text-right pr-12 shadow-2xl transition-all`}
                                                            onChange={(e) => setTempData({ ...(tempData || { title: addFlow.type === 'expense' ? 'お小遣い受取' : '臨時収入', category: addFlow.type === 'expense' ? '出金' : '臨時収入' }), amount: Number(e.target.value) })}
                                                        />
                                                        <div className="flex flex-wrap justify-center gap-4 mt-8">
                                                            {[100, 500, 1000, 5000].map(val => (
                                                                <button
                                                                    key={val}
                                                                    onClick={() => setTempData({ ...(tempData || { title: addFlow.type === 'expense' ? 'お小遣い受取' : '臨時収入', category: addFlow.type === 'expense' ? '出金' : '臨時収入' }), amount: (tempData?.amount || 0) + val })}
                                                                    className="px-8 py-5 bg-white border-2 border-slate-100 rounded-[30px] font-black text-xl text-slate-700 shadow-lg active:scale-95 transition-all"
                                                                >+¥{val}</button>
                                                            ))}
                                                            <button onClick={() => setTempData({ ...(tempData || { title: addFlow.type === 'expense' ? 'お小遣い受取' : '出金', category: '出金' }), amount: 0 })} className="px-8 py-5 bg-rose-50 text-rose-500 rounded-[30px] font-black text-xl border-none shadow-md">Clear</button>
                                                        </div>
                                                    </div>

                                                    <div className="bg-slate-50 p-10 rounded-[56px] border border-slate-100">
                                                        <p className="text-[12px] font-black text-slate-400 uppercase tracking-widest mb-6 italic px-2">
                                                            {addFlow.type === 'expense' ? 'なにに つかった？' : 'だれに もらった？'}
                                                        </p>
                                                        <div className="grid grid-cols-2 gap-4">
                                                            {addFlow.type === 'expense' ? (
                                                                <>
                                                                    {[
                                                                        { id: 'toy', icon: <Target />, label: 'おもちゃ', color: 'bg-indigo-50 text-indigo-600' },
                                                                        { id: 'candy', icon: <Music />, label: 'おかし', color: 'bg-rose-50 text-rose-600' },
                                                                        { id: 'payout', icon: <Wallet />, label: 'おこづかい受取', color: 'bg-amber-50 text-amber-700' },
                                                                        { id: 'other', icon: <Plus />, label: 'その他', color: 'bg-slate-100 text-slate-600' },
                                                                    ].map(item => (
                                                                        <button
                                                                            key={item.id}
                                                                            onClick={() => setTempData({ ...(tempData || { amount: 0, category: '出金' }), title: item.label, category: '出金' })}
                                                                            className={`flex items-center gap-4 p-5 rounded-[32px] transition-all border-none ${tempData?.title === item.label ? 'bg-rose-600 text-white shadow-2xl scale-105' : 'bg-white text-slate-700 shadow-md'}`}
                                                                        >
                                                                            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${tempData?.title === item.label ? 'bg-white/20' : item.color}`}>{item.icon}</div>
                                                                            <span className="text-sm font-black italic">{item.label}</span>
                                                                        </button>
                                                                    ))}
                                                                </>
                                                            ) : (
                                                                <>
                                                                    {[
                                                                        { id: 'grandpa', icon: <Baby />, label: 'おじいちゃん', color: 'bg-indigo-50 text-indigo-600' },
                                                                        { id: 'grandma', icon: <Music />, label: 'おばあちゃん', color: 'bg-rose-50 text-rose-600' },
                                                                        { id: 'otoshidama', icon: <Gift />, label: 'おとしだま', color: 'bg-amber-50 text-amber-700' },
                                                                        { id: 'allowance', icon: <Wallet />, label: 'おこづかい', color: 'bg-emerald-50 text-emerald-700' },
                                                                    ].map(item => (
                                                                        <button
                                                                            key={item.id}
                                                                            onClick={() => setTempData({ ...(tempData || { amount: 0, category: '臨時収入' }), title: item.label, category: '臨時収入' })}
                                                                            className={`flex items-center gap-4 p-5 rounded-[32px] transition-all border-none ${tempData?.title === item.label ? 'bg-indigo-600 text-white shadow-2xl scale-105' : 'bg-white text-slate-700 shadow-md'}`}
                                                                        >
                                                                            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${tempData?.title === item.label ? 'bg-white/20' : item.color}`}>{item.icon}</div>
                                                                            <span className="text-sm font-black italic">{item.label}</span>
                                                                        </button>
                                                                    ))}
                                                                </>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {!isPremium && <AdBanner className="mb-6 w-full" />}

                                                    <button
                                                        onClick={() => { if (tempData && tempData.amount > 0) setAddFlow({ ...addFlow, step: 2 }); }}
                                                        className={`w-full h-28 ${addFlow.type === 'expense' ? 'bg-rose-600' : 'bg-slate-900'} text-white rounded-[50px] font-black text-2xl tracking-[0.2em] uppercase italic shadow-2xl disabled:opacity-30 border-none transition-all active:scale-95`}
                                                    >
                                                        つぎへ
                                                    </button>
                                                </div>
                                            </motion.div>
                                        )
                                    ) : addFlow.step === 2 && addFlow.type === 'chore' ? (
                                        <motion.div key="chore-result" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="pb-10">
                                            <button onClick={() => setAddFlow({ ...addFlow, step: 1 })} className="mb-10 text-slate-400 font-black text-xs flex items-center gap-2 italic uppercase tracking-widest border-none bg-transparent">
                                                <ChevronLeft size={20} />もどる
                                            </button>
                                            <h2 className="text-4xl font-black text-slate-800 tracking-tighter italic mb-10 text-center">どうだった？</h2>

                                            <div className="grid grid-cols-1 gap-6">
                                                {/* できた（報酬） */}
                                                {/* できた（報酬） */}
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        if (!tempData) return;
                                                        const rewardAmount = activeProfile.customPricing?.[tempData.categoryId || 0] || 10;
                                                        setTempData({ ...tempData, amount: rewardAmount });
                                                        setAddFlow(prev => ({ ...prev, step: 3 }));
                                                    }}
                                                    className="w-full p-12 rounded-[56px] bg-gradient-to-br from-indigo-500 to-indigo-700 hover:from-indigo-600 hover:to-indigo-800 text-white font-black shadow-2xl hover:scale-[1.02] active:scale-95 transition-all border-none"
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-6">
                                                            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center">
                                                                <Check size={40} />
                                                            </div>
                                                            <div className="text-left">
                                                                <p className="text-3xl italic mb-1">できた！</p>
                                                                <p className="text-sm opacity-80">がんばったね</p>
                                                            </div>
                                                        </div>
                                                        <p className="text-5xl tracking-tighter">+¥{activeProfile.customPricing?.[tempData?.categoryId || 0] || 10}</p>
                                                    </div>
                                                </button>

                                                {/* できなかった（罰金） - Light/Premium only */}
                                                {!subscriptionPlan.startsWith('free') && (
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            if (!tempData) return;
                                                            const penaltyAmount = activeProfile.customPenalties?.[tempData.categoryId || 0] || 10;
                                                            setTempData({ ...tempData, amount: -penaltyAmount, title: `${tempData.title}（できなかった）` });
                                                            setAddFlow(prev => ({ ...prev, step: 3 }));
                                                        }}
                                                        className="w-full p-12 rounded-[56px] bg-gradient-to-br from-rose-500 to-rose-700 hover:from-rose-600 hover:to-rose-800 text-white font-black shadow-2xl hover:scale-[1.02] active:scale-95 transition-all border-none"
                                                    >
                                                        <div className="flex items-center justify-between">
                                                            <div className="flex items-center gap-6">
                                                                <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center">
                                                                    <X size={40} />
                                                                </div>
                                                                <div className="text-left">
                                                                    <p className="text-3xl italic mb-1">できなかった</p>
                                                                    <p className="text-sm opacity-80">つぎ がんばろう</p>
                                                                </div>
                                                            </div>
                                                            <p className="text-5xl tracking-tighter">-¥{activeProfile.customPenalties?.[tempData?.categoryId || 0] || 10}</p>
                                                        </div>
                                                    </button>
                                                )}
                                            </div>
                                        </motion.div>
                                    ) : addFlow.step === 2 || addFlow.step === 3 ? (
                                        <motion.div key="date-step" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, y: 20 }} className="pb-10">
                                            <div className="relative mb-14 text-center">
                                                <h2 className="text-6xl font-black text-slate-800 tracking-tighter italic mb-4">いつ？</h2>
                                                <p className="text-sm font-black text-slate-400 tracking-widest uppercase italic">ひにちを おしえてね</p>
                                                <motion.img animate={{ y: [0, -10, 0], rotate: [12, -12, 12] }} transition={{ repeat: Infinity, duration: 4 }} src="/dachin.png" className="absolute -top-16 -right-4 h-40 drop-shadow-2xl" />
                                            </div>

                                            <AnimatePresence mode="wait">
                                                {!showCal ? (
                                                    <motion.div key="date-presets" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
                                                        <button
                                                            onClick={() => {
                                                                const date = getTodayStr();
                                                                if (addFlow.type === 'chore' && activeProfile.bankModeEnabled && tempData && tempData.amount > 0) {
                                                                    setAddFlow({ ...addFlow, step: 4, tempData: { ...tempData, date } } as any);
                                                                } else {
                                                                    handleFinalSubmit(date, false);
                                                                }
                                                            }}
                                                            className="w-full p-12 rounded-[56px] bg-indigo-600 text-white font-black text-3xl shadow-3xl flex items-center justify-between hover:scale-[1.02] active:scale-95 transition-all italic border-none h-32"
                                                        >
                                                            きょう！ <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center"><ArrowRight size={40} /></div>
                                                        </button>
                                                        <button
                                                            onClick={() => {
                                                                const date = getYesterdayStr();
                                                                if (addFlow.type === 'chore' && activeProfile.bankModeEnabled && tempData && tempData.amount > 0) {
                                                                    setAddFlow({ ...addFlow, step: 4, tempData: { ...tempData, date } } as any);
                                                                } else {
                                                                    handleFinalSubmit(date, false);
                                                                }
                                                            }}
                                                            className="w-full p-12 rounded-[56px] bg-slate-100 text-slate-800 font-black text-3xl flex items-center justify-between hover:bg-slate-200 transition-all italic border-none h-32"
                                                        >
                                                            きのう <div className="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center text-slate-400"><ArrowRight size={40} /></div>
                                                        </button>
                                                        <button onClick={() => setShowCal(true)} className="w-full p-12 rounded-[56px] bg-white border-4 border-dashed border-slate-200 text-slate-300 font-black text-2xl flex items-center gap-6 hover:border-indigo-300 hover:text-indigo-400 transition-all italic h-32 pl-12">
                                                            <CalendarIcon size={44} /> きろくを えらぶ...
                                                        </button>
                                                    </motion.div>
                                                ) : (
                                                    <motion.div key="custom-cal" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-slate-900 text-white rounded-[64px] p-10 shadow-3xl">
                                                        <div className="flex justify-between items-center mb-10">
                                                            <button onClick={() => {
                                                                const d = new Date(calDate);
                                                                d.setMonth(d.getMonth() - 1);
                                                                setCalDate(d);
                                                            }} className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center border-none text-white hover:bg-white/20"><ChevronLeft size={32} /></button>
                                                            <div className="text-center">
                                                                <p className="text-[10px] font-black tracking-widest uppercase text-indigo-300 mb-1">{calDate.getFullYear()}</p>
                                                                <p className="text-3xl font-black italic tracking-tighter">{calDate.getMonth() + 1}月</p>
                                                            </div>
                                                            <button onClick={() => {
                                                                const d = new Date(calDate);
                                                                d.setMonth(d.getMonth() + 1);
                                                                setCalDate(d);
                                                            }} className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center border-none text-white hover:bg-white/20"><ChevronRight size={32} /></button>
                                                        </div>

                                                        <div className="grid grid-cols-7 gap-2 text-center mb-6">
                                                            {['日', '月', '火', '水', '木', '金', '土'].map((d, i) => (
                                                                <div key={i} className={`text-[10px] font-black uppercase tracking-widest ${i === 0 ? 'text-rose-400' : i === 6 ? 'text-indigo-400' : 'text-slate-500'}`}>{d}</div>
                                                            ))}
                                                        </div>

                                                        <div className="grid grid-cols-7 gap-2">
                                                            {Array.from({ length: new Date(calDate.getFullYear(), calDate.getMonth(), 1).getDay() }).map((_, i) => <div key={`empty-${i}`} />)}
                                                            {Array.from({ length: new Date(calDate.getFullYear(), calDate.getMonth() + 1, 0).getDate() }).map((_, i) => {
                                                                const day = i + 1;
                                                                const dateStr = `${calDate.getFullYear()}-${String(calDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                                                                const isToday = getTodayStr() === dateStr;
                                                                return (
                                                                    <button
                                                                        key={day}
                                                                        onClick={() => {
                                                                            if (addFlow.type === 'chore' && activeProfile.bankModeEnabled) {
                                                                                setAddFlow({ ...addFlow, step: 3, tempData: { ...tempData, date: dateStr } } as any);
                                                                            } else {
                                                                                handleFinalSubmit(dateStr, false);
                                                                            }
                                                                        }}
                                                                        className={`aspect-square rounded-3xl font-black text-xl transition-all border-none flex items-center justify-center ${isToday ? 'bg-indigo-500 text-white shadow-[0_0_30px_rgba(99,102,241,0.5)] scale-110' : 'bg-white/5 text-white hover:bg-white/20'}`}
                                                                    >
                                                                        {day}
                                                                    </button>
                                                                );
                                                            })}
                                                        </div>

                                                        <button onClick={() => setShowCal(false)} className="w-full mt-12 py-6 bg-white/10 text-slate-400 rounded-full font-black text-xs uppercase tracking-widest border-none">もどる</button>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </motion.div>
                                    ) : addFlow.step === 3 ? (
                                        <motion.div key="saving-choice" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8 pb-10">
                                            <div className="text-center space-y-4 mb-2">
                                                <h2 className="text-6xl font-black text-slate-800 tracking-tighter italic">どうする？</h2>
                                                <p className="text-sm font-black text-slate-400 tracking-widest uppercase italic">おかねの あずけかたを えらぼう</p>
                                            </div>
                                            <div className="grid grid-cols-1 gap-6">
                                                {!isPremium && !premiumTier.startsWith('lite') && (
                                                    <button
                                                        onClick={() => {
                                                            setIsWatchingAd(true);
                                                            setTimeout(() => {
                                                                setIsWatchingAd(false);
                                                                const bonus = Math.floor(tempData!.amount * 0.5);
                                                                setTempData({ ...tempData!, amount: tempData!.amount + bonus, title: `${tempData!.title} (動画ボーナス +¥${bonus})` });
                                                                handleFinalSubmit((addFlow as any).tempData.date, false);
                                                            }, 3000);
                                                        }}
                                                        className="w-full p-10 rounded-[56px] bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-2xl hover:scale-[1.02] active:scale-95 transition-all text-left relative overflow-hidden group border-none"
                                                    >
                                                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform" />
                                                        <div className="relative z-10 flex items-center gap-8">
                                                            <div className="w-24 h-24 bg-white/20 rounded-[40px] flex items-center justify-center shadow-lg"><Video size={48} /></div>
                                                            <div>
                                                                <h3 className="text-4xl font-black italic tracking-tighter mb-2">動画を見て報酬UP！</h3>
                                                                <div className="flex items-center gap-3">
                                                                    <div className="bg-white text-orange-600 px-3 py-1 rounded-full text-[10px] font-black italic shadow-md">ボーナス機能</div>
                                                                    <p className="text-xl font-black italic text-white underline decoration-white/40 decoration-4">報酬がさらに +50%</p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => handleFinalSubmit((addFlow as any).tempData.date, true)}
                                                    className="w-full p-10 rounded-[56px] bg-gradient-to-br from-indigo-600 to-indigo-500 text-white shadow-2xl hover:scale-[1.02] active:scale-95 transition-all text-left relative overflow-hidden group border-none"
                                                >
                                                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform" />
                                                    <div className="relative z-10 flex items-center gap-8">
                                                        <div className="w-24 h-24 bg-white/20 rounded-[40px] flex items-center justify-center shadow-lg"><Wallet size={48} /></div>
                                                        <div>
                                                            <h3 className="text-4xl font-black italic tracking-tighter mb-2">銀行へあずける</h3>
                                                            <div className="flex items-center gap-3">
                                                                <div className="bg-amber-400 text-slate-900 px-3 py-1 rounded-full text-[10px] font-black italic shadow-md">おすすめ！</div>
                                                                <p className="text-xl font-black italic text-indigo-100 underline decoration-amber-400 decoration-4">利息ボーナス +{activeProfile.bankInterestRate}%</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </button>
                                                <button
                                                    onClick={() => handleFinalSubmit((addFlow as any).tempData.date, false)}
                                                    className="w-full p-10 rounded-[56px] bg-slate-100 text-slate-400 hover:bg-slate-200 transition-all text-left border-none"
                                                >
                                                    <div className="flex items-center gap-8">
                                                        <div className="w-24 h-24 bg-white rounded-[40px] flex items-center justify-center shadow-md"><Coins size={48} className="text-slate-300" /></div>
                                                        <div>
                                                            <h3 className="text-3xl font-black italic tracking-tighter mb-1">おこづかいでもらう</h3>
                                                            <p className="text-sm font-black italic opacity-60">そのまま おかねを もらいます</p>
                                                        </div>
                                                    </div>
                                                </button>
                                            </div>
                                            <button onClick={() => setAddFlow({ ...addFlow, step: 2 })} className="w-full py-6 text-slate-400 font-black text-xs uppercase tracking-widest border-none bg-transparent">もどる</button>
                                        </motion.div>
                                    ) : (
                                        <div className="hidden" />
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        </div>
                    )
                }
            </AnimatePresence >

            <AnimatePresence>
                {showApproval && (
                    <div className="fixed inset-0 z-[100]">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-slate-900/90 backdrop-blur-3xl" />
                        <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="fixed inset-0 flex items-center justify-center z-[101] p-6 text-slate-800">
                            <div className="bg-white rounded-[72px] p-16 max-w-sm w-full text-center shadow-[0_50px_100px_rgba(0,0,0,0.4)]">
                                <div className="w-28 h-28 bg-indigo-50 text-indigo-600 rounded-[40px] flex items-center justify-center mx-auto mb-12 shadow-inner scale-110"><ShieldAlert size={48} /></div>
                                <h3 className="text-4xl font-black mb-6 tracking-tighter uppercase italic text-slate-800">パパ・ママに聞いてね</h3>
                                <div className="flex gap-5">
                                    <button onClick={() => setShowApproval(null)} className="flex-1 py-7 bg-slate-100 text-slate-400 rounded-[32px] font-black text-xs border-none">キャンセル</button>
                                    <button onClick={() => { if (showApproval.type === 'theme') setTheme(showApproval.value); setShowApproval(null); }} className="flex-2 py-7 bg-slate-900 text-white rounded-[32px] font-black text-xs px-12 shadow-3xl border-none">OK！</button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {showQRModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowQRModal(false)} className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm" />
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                            className="relative w-full max-w-md bg-white rounded-[48px] shadow-3xl overflow-hidden"
                        >
                            <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-gradient-to-r from-indigo-50 to-purple-50">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-indigo-600 shadow-md"><QrCode size={24} /></div>
                                    <div>
                                        <h3 className="text-xl font-black italic text-slate-800">家族を招待</h3>
                                        <p className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">Family Invitation</p>
                                    </div>
                                </div>
                                <button onClick={() => setShowQRModal(false)} className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-slate-400 border-none shadow-sm"><X size={20} /></button>
                            </div>

                            <div className="p-8 text-center space-y-6">
                                <div className="bg-slate-50 rounded-3xl p-6 space-y-4">
                                    <p className="text-sm font-black text-slate-700 leading-relaxed">
                                        お子様の端末でこのQRコードを読み取ると、<br />
                                        自動的に家族グループに参加できます
                                    </p>
                                    <div className="bg-white p-6 rounded-2xl shadow-inner inline-block">
                                        <QRCodeSVG
                                            value={JSON.stringify({
                                                type: 'family-invite',
                                                familyId: familyId,
                                                timestamp: Date.now()
                                            })}
                                            size={200}
                                            level="H"
                                            includeMargin={true}
                                        />
                                    </div>
                                    <p className="text-[10px] text-slate-400 font-bold italic">
                                        Family ID: {familyId.slice(-8)}
                                    </p>
                                </div>

                                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-left space-y-2">
                                    <p className="text-xs font-black text-amber-900">使い方</p>
                                    <ol className="text-[10px] text-slate-600 space-y-1 pl-4 list-decimal">
                                        <li>お子様の端末でアプリを開く</li>
                                        <li>「子供として参加」を選択</li>
                                        <li>このQRコードをカメラで読み取る</li>
                                        <li>自動的に家族グループに参加完了！</li>
                                    </ol>
                                </div>

                                <button
                                    onClick={() => setShowQRModal(false)}
                                    className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-sm shadow-lg active:scale-95 transition-all border-none"
                                >
                                    閉じる
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* --- Success Screen --- */}
            <AnimatePresence>
                {showSuccess && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                        className="fixed inset-0 z-[200] bg-slate-900/90 backdrop-blur-xl flex items-center justify-center p-4"
                    >
                        <div className="w-full max-w-sm bg-white rounded-[48px] p-8 text-center shadow-2xl relative overflow-hidden">
                            <div className={`absolute top-0 left-0 w-full h-32 ${isSuccessPenalty ? 'bg-rose-50' : 'bg-indigo-50'}`} />
                            <div className="relative z-10">
                                <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl relative">
                                    <img src={isSuccessPenalty ? "/odachin_crying_face.png" : "/dachin.png"} className="w-24 h-24 object-contain" />
                                    <div className={`absolute -bottom-2 -right-2 ${isSuccessPenalty ? 'bg-slate-400' : 'bg-amber-400'} text-white w-12 h-12 rounded-full flex items-center justify-center font-black text-xl shadow-lg border-4 border-white`}>
                                        {isSuccessPenalty ? <X size={24} /> : <Check size={24} />}
                                    </div>
                                </div>
                                <h3 className={`text-4xl font-black ${isSuccessPenalty ? 'text-rose-500' : 'text-indigo-600'} mb-2 italic tracking-tighter`}>
                                    {isSuccessPenalty ? 'ざんねん...' : '記録完了！'}
                                </h3>
                                <p className="text-slate-400 font-bold mb-8 italic">
                                    {isSuccessPenalty ? 'つぎは がんばろう！' : 'よくできました！'}
                                </p>

                                {/* Ad Banner in Success Screen */}
                                {!isPremium && (
                                    <div className="mb-6">
                                        <AdBanner position="horizontal" className="shadow-sm" />
                                    </div>
                                )}

                                <button onClick={handleSuccessClose} className="w-full py-5 bg-slate-900 text-white rounded-3xl font-black shadow-xl active:scale-95 transition-all text-lg tracking-widest italic border-none">
                                    とじる
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {isWatchingAd && (
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[300] bg-black flex flex-col items-center justify-center text-white"
                    >
                        <div className="w-full max-w-sm aspect-video bg-slate-800 rounded-2xl flex flex-col items-center justify-center relative overflow-hidden">
                            <Video className="text-white/20 animate-pulse" size={80} />
                            <div className="absolute bottom-0 left-0 h-1 bg-indigo-500 animate-[progress_3s_linear]" style={{ width: '100%' }} />
                        </div>
                        <p className="mt-8 font-black italic animate-bounce">広告を再生中...</p>
                        <style>{`
                            @keyframes progress {
                                from { width: 0%; }
                                to { width: 100%; }
                            }
                        `}</style>
                    </motion.div>
                )}
            </AnimatePresence>
        </div >
    )
}

// --- SETUP WIZARD ---
function SetupWizard({ onComplete, onShowQR }: { onComplete: (data: any) => void; onShowQR: () => void }) {
    const [step, setStep] = useState(1)
    const [setupData, setSetupData] = useState({ name: '', gender: 'boy' as 'boy' | 'girl', goal: '', amount: 0, pass: '', readingLevel: 'some' as 'none' | 'some' })

    const steps = [
        { title: '保護者の方へ', desc: 'このアプリは保護者の方が設定してください', icon: <ShieldCheck /> },
        { title: 'ポケろぐへようこそ！', desc: 'お手伝いを通してお金について学ぼう！', icon: <Sparkles /> },
        { title: '管理パスコード', desc: '保護者専用のパスコード（4ケタ）を設定', icon: <Lock /> },
        { title: 'お子様の名前', desc: 'だれが使うかな？', icon: <UserCircle /> },
        { title: 'せいべつ', desc: '「くん」「ちゃん」どっちでよぶ？', icon: <Baby /> },
        { title: '読みレベル', desc: 'お子様は文字はどれくらい読めるかな？', icon: <BookOpenCheck /> },
        { title: '目標のアイテム', desc: '何に向かってがんばる？', icon: <Target /> },
        { title: '目標の金額', desc: 'いくら貯めればいい？', icon: <Coins /> },
        { title: '準備完了！', desc: 'おダチンくんと一緒に、お仕事を始めよう！', icon: <Check /> },
    ]

    const handleNext = () => {
        if (step < steps.length) setStep(step + 1)
        else onComplete(setupData)
    }

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 text-slate-800">
            <div className="bg-white rounded-[40px] shadow-[0_30px_60px_rgba(0,0,0,0.05)] p-8 sm:p-12 max-w-lg w-full relative overflow-hidden border border-slate-100">
                <div className="flex justify-between items-center mb-10 px-2">
                    {steps.map((_, i) => <motion.div key={i} animate={{ scale: step > i ? 1.2 : 1 }} className={`h-2 rounded-full transition-all duration-700 ${step > i ? 'w-8 bg-indigo-600' : 'w-2 bg-slate-100'}`} />)}
                </div>

                <AnimatePresence mode="wait">
                    <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="text-center">
                        <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-[28px] flex items-center justify-center mx-auto mb-6 shadow-xl">{steps[step - 1].icon}</div>
                        <h2 className="text-2xl font-black mb-4 tracking-tighter italic uppercase underline decoration-indigo-200 underline-offset-4 text-slate-800">{steps[step - 1].title}</h2>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.3em] mb-10 leading-relaxed px-4">{steps[step - 1].desc}</p>

                        <div className="mb-10">
                            {step === 1 && (
                                <div className="space-y-6">
                                    <div className="w-20 h-20 mx-auto bg-amber-50 rounded-full flex items-center justify-center mb-6">
                                        <ShieldCheck size={48} className="text-amber-600" />
                                    </div>
                                    <div className="bg-amber-50 border-2 border-amber-200 rounded-3xl p-6 space-y-4">
                                        <p className="text-sm font-black text-amber-900 leading-relaxed">
                                            ⚠️ このアプリは<span className="text-amber-600 underline">保護者の方</span>が設定してください
                                        </p>
                                        <p className="text-xs text-slate-600 leading-relaxed">
                                            • お子様が勝手に設定できないようにパスコードを設定します<br />
                                            • 保護者モードで管理・承認ができます<br />
                                            • お子様用の端末は後で設定できます
                                        </p>
                                    </div>
                                    <p className="text-[10px] text-slate-400 text-center italic">
                                        お子様には見せずに、保護者の方だけで設定を進めてください
                                    </p>
                                </div>
                            )}
                            {step === 2 && (
                                <div className="space-y-6">
                                    <div className="flex justify-center mb-4">
                                        <motion.div
                                            animate={{ y: [0, -10, 0], rotate: [3, -3, 3] }}
                                            transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                                            className="relative"
                                        >
                                            <div className="absolute inset-0 bg-indigo-100 blur-2xl rounded-full opacity-30 scale-125" />
                                            <img src="/dachin.png" className="h-32 w-32 object-contain relative z-10" />
                                        </motion.div>
                                    </div>
                                    <div className="flex justify-center">
                                        <div className="bg-indigo-600 text-white px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest uppercase italic shadow-md">Family Money Education</div>
                                    </div>
                                    <p className="text-xs font-bold text-slate-400 leading-relaxed italic">
                                        「ポケろぐ」は、お手伝いを通じてお子様が<br />
                                        楽しみながらお金の管理を学べるアプリです。
                                    </p>
                                </div>
                            )}
                            {step === 3 && (
                                <div className="space-y-4">
                                    <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 mb-4">
                                        <p className="text-xs font-black text-rose-700 text-center">
                                            保護者専用パスコード<br />
                                            <span className="text-[10px] font-normal text-slate-600">お子様に教えないでください</span>
                                        </p>
                                    </div>
                                    <input autoFocus type="password" placeholder="4ケタ" maxLength={4} className="w-full text-center font-black text-4xl bg-transparent border-b-4 border-slate-100 focus:border-indigo-400 outline-none pb-4 transition-all placeholder:text-slate-100 italic text-slate-800" onChange={(e) => setSetupData({ ...setupData, pass: e.target.value })} />
                                </div>
                            )}
                            {step === 4 && (
                                <input autoFocus type="text" placeholder="なまえを いれてね" className="w-full text-center font-black text-4xl bg-transparent border-b-4 border-slate-100 focus:border-indigo-400 outline-none pb-4 transition-all placeholder:text-slate-100 italic text-slate-800" onChange={(e) => setSetupData({ ...setupData, name: e.target.value })} />
                            )}
                            {step === 5 && (
                                <div className="grid grid-cols-2 gap-4">
                                    {[
                                        { id: 'boy', label: '男の子', desc: 'おとこのこ', color: 'bg-indigo-50 text-indigo-600', icon: <UserCircle size={32} /> },
                                        { id: 'girl', label: '女の子', desc: 'おんなのこ', color: 'bg-rose-50 text-rose-500', icon: <UserCircle size={32} /> },
                                    ].map(g => (
                                        <button
                                            key={g.id}
                                            onClick={() => { setSetupData({ ...setupData, gender: g.id as any }); handleNext(); }}
                                            className={`p-6 rounded-[32px] border-4 border-transparent transition-all flex flex-col items-center gap-2 ${g.color} hover:scale-105 active:scale-95`}
                                        >
                                            <div className="w-16 h-16 bg-white rounded-[24px] flex items-center justify-center shadow-lg">{g.icon}</div>
                                            <span className="text-xl font-black italic">{g.label}</span>
                                        </button>
                                    ))}
                                </div>
                            )}
                            {step === 6 && (
                                <div className="grid grid-cols-2 gap-4">
                                    {[
                                        { id: 'none', label: 'よめない', desc: 'ひらがな中心', color: 'bg-rose-50 text-rose-500' },
                                        { id: 'some', label: 'よめる', desc: 'ひらがな＋アイコン', color: 'bg-indigo-50 text-indigo-600' },
                                    ].map(lvl => (
                                        <button
                                            key={lvl.id}
                                            onClick={() => { setSetupData({ ...setupData, readingLevel: lvl.id as any }); handleNext(); }}
                                            className={`p-6 rounded-[32px] border-4 border-transparent transition-all flex flex-col items-center gap-2 ${lvl.color} hover:scale-105 active:scale-95 text-center shadow-md`}
                                        >
                                            <span className="text-xl font-black italic block whitespace-nowrap">{lvl.label}</span>
                                            <span className="text-[9px] font-bold opacity-60 uppercase tracking-widest">{lvl.desc}</span>
                                        </button>
                                    ))}
                                </div>
                            )}
                            {step === 7 && (
                                <div className="space-y-6">
                                    <input
                                        autoFocus
                                        type="text"
                                        placeholder="なにを かう？"
                                        value={setupData.goal}
                                        className="w-full text-center font-black text-3xl bg-transparent border-b-4 border-slate-100 focus:border-indigo-400 outline-none pb-4 transition-all placeholder:text-slate-100 italic text-slate-800"
                                        onChange={(e) => setSetupData({ ...setupData, goal: e.target.value })}
                                    />
                                    <div className="grid grid-cols-2 gap-3">
                                        {['おもちゃ', 'ゲーム', 'おかし', 'ちょきん'].map(preset => (
                                            <button
                                                key={preset}
                                                onClick={() => setSetupData({ ...setupData, goal: preset })}
                                                className={`py-4 rounded-3xl font-black text-xs transition-all shadow-sm ${setupData.goal === preset ? 'bg-indigo-600 text-white scale-105' : 'bg-white text-slate-400'}`}
                                            >
                                                {preset}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                            {step === 8 && (
                                <div className="space-y-6">
                                    <div className="relative">
                                        <span className="absolute left-6 bottom-4 text-xl font-black text-slate-300 tracking-tighter italic">¥</span>
                                        <input
                                            autoFocus
                                            type="number"
                                            value={setupData.amount || ''}
                                            placeholder="500"
                                            className="w-full text-center font-black text-5xl bg-transparent border-b-4 border-slate-100 focus:border-indigo-400 outline-none pb-4 transition-all placeholder:text-slate-100 italic text-slate-800"
                                            onChange={(e) => setSetupData({ ...setupData, amount: Number(e.target.value) })}
                                        />
                                    </div>
                                    <div className="flex justify-center gap-2 overflow-x-auto pb-2 no-scrollbar">
                                        {[100, 500, 1000, 3000].map(val => (
                                            <button
                                                key={val}
                                                onClick={() => setSetupData({ ...setupData, amount: val })}
                                                className={`shrink-0 px-6 py-3 rounded-full font-black text-sm border-none shadow-md transition-all ${setupData.amount === val ? 'bg-indigo-600 text-white scale-105' : 'bg-white text-slate-400'}`}
                                            >¥{val.toLocaleString()}</button>
                                        ))}
                                    </div>
                                </div>
                            )}
                            {step === 9 && (
                                <div className="space-y-6">
                                    <div className="py-4 flex flex-col items-center">
                                        <motion.div
                                            animate={{ rotate: [0, 5, -5, 0], scale: [1, 1.05, 1] }}
                                            transition={{ repeat: Infinity, duration: 3 }}
                                            className="w-32 h-32 rounded-full overflow-hidden mb-6 border-[8px] border-indigo-50 shadow-xl"
                                        >
                                            <img src="/dachin.png" className="w-full h-full object-contain" />
                                        </motion.div>
                                        <p className="text-lg font-black text-indigo-500 uppercase tracking-[0.6em] italic animate-pulse">がんばろう！</p>
                                    </div>

                                    <div className="bg-indigo-50 border-2 border-indigo-200 rounded-3xl p-6 space-y-4">
                                        <p className="text-sm font-black text-indigo-900 text-center">
                                            お子様用の端末を追加しますか？
                                        </p>
                                        <p className="text-[10px] text-slate-600 text-center leading-relaxed">
                                            QRコードを表示して、お子様の端末で読み取ると<br />
                                            簡単に家族グループに参加できます
                                        </p>
                                        <div className="grid grid-cols-2 gap-3">
                                            <button
                                                onClick={() => {
                                                    handleNext();
                                                    setTimeout(() => onShowQR(), 500);
                                                }}
                                                className="py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs shadow-lg active:scale-95 transition-all border-none"
                                            >
                                                今すぐ追加
                                            </button>
                                            <button
                                                onClick={handleNext}
                                                className="py-4 bg-white text-slate-600 rounded-2xl font-black text-xs border-2 border-slate-200 active:scale-95 transition-all"
                                            >
                                                後で設定
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {step !== 5 && step !== 6 && (
                            <button key="next-btn" onClick={handleNext} disabled={step === 3 && setupData.pass.length !== 4} className="w-full h-20 bg-slate-900 text-white rounded-[32px] font-black text-lg tracking-[0.3em] shadow-xl active:scale-95 transition-all flex items-center justify-center gap-6 uppercase italic border-none mt-4 disabled:opacity-30 disabled:cursor-not-allowed">
                                {step === 1 ? '保護者として設定' : step === steps.length ? 'はじめる！' : 'つぎへ'} <ArrowRight size={28} />
                            </button>
                        )}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    )
}


// QR Scanner Component
function QRScanner({ role, onBack, onSuccess }: {
    role: 'parent' | 'child';
    onBack: () => void;
    onSuccess: (data: { type: string; familyId: string; timestamp: number }) => void;
}) {
    const [isScanning, setIsScanning] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const scannerRef = useRef<Html5Qrcode | null>(null);

    useEffect(() => {
        const startScanner = async () => {
            try {
                const scanner = new Html5Qrcode("qr-reader");
                scannerRef.current = scanner;

                await scanner.start(
                    { facingMode: "environment" },
                    {
                        fps: 10,
                        qrbox: { width: 250, height: 250 }
                    },
                    (decodedText) => {
                        try {
                            const data = JSON.parse(decodedText);
                            if (data.type === 'family-invite' && data.familyId) {
                                scanner.stop().then(() => {
                                    onSuccess(data);
                                });
                            }
                        } catch (e) {
                            setError('無効なQRコードです');
                        }
                    },
                    (errorMessage) => {
                        // Ignore scan errors
                    }
                );

                setIsScanning(true);
            } catch (err) {
                setError('カメラにアクセスできませんでした');
            }
        };

        startScanner();

        return () => {
            if (scannerRef.current) {
                scannerRef.current.stop().catch(() => { });
            }
        };
    }, [onSuccess]);

    return (
        <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6">
            <div className="w-full max-w-md space-y-8">
                <button
                    onClick={() => {
                        if (scannerRef.current) {
                            scannerRef.current.stop().then(() => onBack());
                        } else {
                            onBack();
                        }
                    }}
                    className="flex items-center gap-2 text-white font-black text-xs border-none bg-transparent"
                >
                    <ChevronLeft size={20} />もどる
                </button>

                <div className="bg-white rounded-[32px] p-8 space-y-6">
                    <div className="w-20 h-20 mx-auto bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
                        <QrCode size={40} />
                    </div>
                    <h2 className="text-2xl font-black text-slate-800 text-center">QRコードをスキャン</h2>

                    <div id="qr-reader" className="rounded-2xl overflow-hidden"></div>

                    {error && (
                        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4">
                            <p className="text-xs font-bold text-rose-700 text-center">{error}</p>
                        </div>
                    )}

                    <p className="text-xs text-slate-500 text-center">
                        {role === 'parent' ? '保護者' : '子供'}として家族グループに参加します
                    </p>
                </div>
            </div>
        </div>
    );
}

// --- 3D-ish Interactive Mascot ---
function DachinMascot({
    mode = 'float',
    position = 'center',
    actionTrigger = 0,
    costume = null,
    mascotMessage = null,
    mood = 'happy'
}: {
    mode?: 'float' | 'peek' | 'jump';
    position?: 'center' | 'bottom-right' | 'bottom-left';
    actionTrigger?: number;
    costume?: string | null;
    mascotMessage?: string | null;
    mood?: 'happy' | 'sad';
}) {
    const [style, setStyle] = useState({ rotateX: 0, rotateY: 0, x: 0, y: 0 });
    const controls = useAnimation();

    useEffect(() => {
        const handleMove = (e: MouseEvent) => {
            const centerX = window.innerWidth / 2;
            const centerY = window.innerHeight / 2;
            const moveX = (e.clientX - centerX) / 60;
            const moveY = (e.clientY - centerY) / 60;

            setStyle({
                rotateX: (e.clientY / window.innerHeight - 0.5) * -15,
                rotateY: (e.clientX / window.innerWidth - 0.5) * 15,
                x: moveX,
                y: moveY
            });
        };
        window.addEventListener('mousemove', handleMove);
        return () => window.removeEventListener('mousemove', handleMove);
    }, []);

    useEffect(() => {
        if (actionTrigger > 0) {
            const reactions = [
                // 1. スピンジャンプ
                {
                    y: [0, -70, 0],
                    rotateZ: [0, 360],
                    scale: [1, 1.2, 0.9, 1.1, 1],
                    transition: { duration: 0.6, ease: "backOut" }
                },
                // 2. ぷるぷるシェイク
                {
                    x: [0, -10, 10, -10, 10, 0],
                    scale: [1, 1.3, 0.8, 1.2, 1],
                    transition: { duration: 0.5, ease: "easeInOut" }
                },
                // 3. バク転（ダイナミック）
                {
                    y: [0, -100, 0],
                    rotateX: [0, 360],
                    scale: [1, 1.4, 0.7, 1],
                    transition: { duration: 0.8, ease: "circOut" }
                },
                // 4. 横への大きなスイング
                {
                    rotateZ: [0, -30, 30, -20, 20, 0],
                    x: [0, -20, 20, -10, 10, 0],
                    transition: { duration: 0.7, ease: "softBezel" }
                },
                // 5. おどおど（小さく高速振動）
                {
                    scale: [1, 1.1, 0.95, 1.05, 1],
                    y: [0, -5, 5, -5, 5, 0],
                    transition: { duration: 0.4, repeat: 1 }
                }
            ];

            const selected = reactions[actionTrigger % reactions.length];
            controls.start(selected);
        }
    }, [actionTrigger, controls]);

    const variants = {
        float: {
            y: [0, -15, 0],
            transition: { duration: 3, repeat: Infinity, ease: "easeInOut" }
        },
        peek: {
            x: [60, 0],
            opacity: [0, 1],
            transition: { type: "spring", damping: 10 }
        },
        jump: {
            y: [60, 0],
            scale: [0.8, 1],
            opacity: [0, 1],
            transition: { type: "spring", bounce: 0.5 }
        }
    };

    const posClasses = {
        'center': 'relative',
        'bottom-right': 'fixed bottom-24 right-8 z-50',
        'bottom-left': 'fixed bottom-24 left-8 z-50'
    };

    return (
        <div className="relative group">
            <motion.div
                variants={variants}
                animate={mode}
                className={`${posClasses[position]} perspective-1000 select-none pointer-events-none`}
                style={{
                    transformStyle: 'preserve-3d',
                    rotateX: style.rotateX,
                    rotateY: style.rotateY,
                    x: style.x,
                    y: style.y
                }}
            >
                {/* Speech Bubble Overlay */}
                <AnimatePresence>
                    {(mascotMessage || (position !== 'center' && false)) && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.5, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.5, y: 10 }}
                            className="absolute bottom-full mb-4 left-1/2 -translate-x-1/2 w-48 bg-white p-4 rounded-[24px] shadow-2xl border-2 border-indigo-100 z-[60] pointer-events-auto"
                        >
                            <p className="text-[12px] font-black text-slate-800 leading-tight italic text-center">{mascotMessage}</p>
                            <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-t-[8px] border-t-white" />
                        </motion.div>
                    )}
                </AnimatePresence>

                <motion.div
                    animate={controls}
                    className="relative w-36 h-36 flex items-center justify-center group pointer-events-auto cursor-pointer"
                >
                    {/* 影 */}
                    <div className="absolute bottom-4 w-24 h-8 bg-black/10 blur-2xl rounded-full" />

                    {/* キャラクター表示エリア */}
                    {position === 'center' ? (
                        <div className="relative w-full h-full rounded-full bg-white shadow-[0_30px_60px_rgba(0,0,0,0.12)] border-[8px] border-white/80 overflow-hidden p-2 flex items-center justify-center">
                            <img
                                src={mood === 'sad' ? "/odachin_crying_face.png" : "/dachin.png"}
                                className={`w-[120%] h-[120%] max-w-none object-contain scale-x-[-1] transition-all duration-700 mix-blend-multiply ${costume === 'item_costume_gold' ? 'sepia-[0.8] saturate-[8] hue-rotate-[0deg] brightness-[1.1] contrast-[1.1]' : ''}`}
                            />
                        </div>
                    ) : (
                        <img
                            src={mood === 'sad' ? "/odachin_crying_face.png" : "/odachin.png"}
                            className={`w-full h-full object-contain scale-x-[-1] drop-shadow-[0_15px_25px_rgba(0,0,0,0.15)] transition-all duration-700 ${costume === 'item_costume_gold' ? 'sepia-[0.8] saturate-[8] hue-rotate-[0deg] brightness-[1.1] contrast-[1.1]' : ''}`}
                            style={{ transform: 'translateZ(20px)' }}
                        />
                    )}
                </motion.div>
            </motion.div>
        </div>
    );
}

// Removed duplicate definitions
export default App;
