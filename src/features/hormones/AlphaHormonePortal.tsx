import React, { useEffect, useState } from 'react';
import { HormoneLandingPage } from './HormoneLandingPage';
import { HormoneOptimizationTab } from './HormoneOptimizationTab';
import { RestaurantOrdersConsole } from './RestaurantOrdersConsole';
import { QuickOrderModal } from './QuickOrderModal';
import { SHOP_LOGO_SRC, type MealCode, type QuickMealOrderRecord } from './hormoneLogic';
import { testConnection } from '../../lib/firebase';

export type PortalView = 'landing' | 'dashboard' | 'orders';

export const AlphaHormonePortal: React.FC = () => {
  const [activeView, setActiveView] = useState<PortalView>('landing');
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [selectedMealCode, setSelectedMealCode] = useState<MealCode>('HB_ALPHA_BEEF_850');
  const [userId, setUserId] = useState<string>('demo-mila-athlete');
  const [recentOrders, setRecentOrders] = useState<QuickMealOrderRecord[]>([]);
  const [staffToken, setStaffToken] = useState<string | null>(null);

  const isStaff = Boolean(staffToken);

  useEffect(() => {
    testConnection();
    const params = new URLSearchParams(window.location.search);
    const viewParam = params.get('view');
    if (viewParam === 'orders' || params.get('staff') === '1') {
      setActiveView('orders');
    } else if (viewParam === 'dashboard' || params.get('autostart') === '1') {
      setActiveView('dashboard');
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch(`/api/orders/quick-meal?user_id=${encodeURIComponent(userId)}`)
      .then((res) => (res.ok ? res.json() : { orders: [] }))
      .then((data) => {
        if (active && Array.isArray(data.orders)) {
          setRecentOrders(data.orders);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [userId]);

  const switchView = (nextView: PortalView, sectionId?: string) => {
    setActiveView(nextView);
    if (sectionId && nextView === 'landing') {
      window.setTimeout(() => {
        const target = document.getElementById(sectionId);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenOrderModal = (mealCode: MealCode) => {
    setSelectedMealCode(mealCode);
    setOrderModalOpen(true);
  };

  const handleOrderCreated = (order: QuickMealOrderRecord) => {
    setRecentOrders((prev) => [order, ...prev]);
  };

  return (
    <div dir="rtl" className="min-h-screen bg-[#0B1210] text-[#F3F7F5] flex flex-col">
      {/* 3-Zone Top Bar Contract (single-row, <= 64px height) */}
      <header className="fixed top-0 inset-x-0 z-40 h-16 bg-[#0B1210]/95 backdrop-blur-md border-b border-[#1F3A30]">
        <div className="max-w-6xl mx-auto h-full px-2.5 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-8">
          {/* Zone 1: Brand mark + single text element wordmark */}
          <button
            type="button"
            onClick={() => switchView('landing')}
            dir="ltr"
            className="flex items-center gap-2 shrink-0 group text-left"
          >
            <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg overflow-hidden border border-[#1F3A30] bg-[#073B13] shrink-0">
              <img
                src={SHOP_LOGO_SRC}
                alt="شعار مطعم Healthy Brunchy Sol+"
                className="w-full h-full object-cover object-top scale-105"
              />
            </span>
            <span className="font-display text-[11px] sm:text-base font-extrabold tracking-tight text-white whitespace-nowrap group-hover:text-amber-400 transition-colors">
              Healthy_Brunchy Sol+
            </span>
          </button>

          {/* Zone 2: Clean single-line navigation links */}
          <nav aria-label="التنقل الرئيسي" className="flex items-center gap-2 sm:gap-6 text-[11px] sm:text-sm font-medium min-w-0">
            <button
              type="button"
              onClick={() => switchView('landing')}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors ${
                activeView === 'landing'
                  ? 'text-amber-400 border-b border-amber-400'
                  : 'text-emerald-100/75 hover:text-white'
              }`}
            >
              العرض
            </button>
            <button
              type="button"
              onClick={() => switchView('dashboard')}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors ${
                activeView === 'dashboard'
                  ? 'text-amber-400 border-b border-amber-400'
                  : 'text-emerald-100/75 hover:text-white'
              }`}
            >
              <span className="sm:hidden">المؤشر</span>
              <span className="hidden sm:inline">لوحة التستوستيرون</span>
            </button>
            {isStaff && (
              <button
                type="button"
                onClick={() => switchView('orders')}
                className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors ${
                  activeView === 'orders'
                    ? 'text-amber-400 border-b border-amber-400'
                    : 'text-emerald-100/75 hover:text-white'
                }`}
              >
                <span className="sm:hidden">الطلبات</span>
                <span className="hidden sm:inline">إدارة الطلبات</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => switchView('landing', 'delivery-checkout')}
              className="hidden md:inline-block whitespace-nowrap shrink-0 text-emerald-100/75 hover:text-white transition-colors"
            >
              التوصيل والدفع
            </button>
            <button
              type="button"
              onClick={() => switchView('landing', 'marketing-assets')}
              className="hidden md:inline-block whitespace-nowrap shrink-0 text-emerald-100/75 hover:text-white transition-colors"
            >
              البوستر والإعلان
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => handleOpenOrderModal('HB_ALPHA_BEEF_850')}
              className="px-2 sm:px-5 py-1.5 sm:py-2 bg-amber-500 hover:bg-amber-400 text-[#0B1210] font-display font-bold text-[11px] sm:text-sm rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              اطلب الآن
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {activeView === 'landing' ? (
          <HormoneLandingPage
            userId={userId}
            onOrderCreated={handleOrderCreated}
            onOpenOrderModal={handleOpenOrderModal}
            onNavigateDashboard={() => switchView('dashboard')}
          />
        ) : activeView === 'dashboard' ? (
          <HormoneOptimizationTab
            userId={userId}
            recentOrders={recentOrders}
            onOpenOrderModal={handleOpenOrderModal}
            onUserIdChange={setUserId}
          />
        ) : (
          <RestaurantOrdersConsole
            staffToken={staffToken}
            onStaffAuthenticated={(token) => {
              setStaffToken(token);
              setActiveView('orders');
            }}
            onStaffSignOut={() => {
              setStaffToken(null);
              switchView('landing');
            }}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="bg-[#0D1915] border-t border-[#1F3A30] py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-emerald-100/65">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-lg overflow-hidden border border-[#1F3A30] bg-[#073B13] shrink-0">
              <img
                src={SHOP_LOGO_SRC}
                alt="شعار مطعم Healthy Brunchy Sol+"
                className="w-full h-full object-cover object-top scale-105"
              />
            </span>
            <div>
              <span dir="ltr" className="inline-block">Healthy_Brunchy Sol+</span> · خط Elite Healthy Food — ميلة، الجزائر (حي بن عزوز المكي "الكمونية")
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => switchView('landing')}
              className="hover:text-white transition-colors"
            >
              صفحة العرض
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => switchView('dashboard')}
              className="hover:text-white transition-colors"
            >
              لوحة المتابعة
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => handleOpenOrderModal('HB_ALPHA_CHICKEN_650')}
              className="text-amber-400 hover:text-amber-300 transition-colors"
            >
              حجز سريع
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => switchView('orders')}
              className="text-emerald-300 hover:text-white transition-colors"
            >
              {isStaff ? 'إدارة طلبات المطعم' : 'دخول الطاقم (Staff)'}
            </button>
          </div>
        </div>
      </footer>

      <QuickOrderModal
        isOpen={orderModalOpen}
        initialMealCode={selectedMealCode}
        userId={userId}
        onClose={() => setOrderModalOpen(false)}
        onOrderCreated={handleOrderCreated}
      />
    </div>
  );
};
