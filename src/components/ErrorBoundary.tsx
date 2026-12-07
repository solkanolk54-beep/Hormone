import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'حدث خطأ غير متوقع في المنصة.',
    };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-screen bg-[#0B1210] text-[#F3F7F5] flex items-center justify-center p-6"
        >
          <div className="max-w-md w-full bg-[#132620] border border-amber-500/40 rounded-xl p-8 text-center space-y-4">
            <h2 className="font-display text-2xl font-bold text-amber-400">
              تعذر عرض هذه الوحدة مؤقتاً
            </h2>
            <p className="text-sm text-emerald-100/80 leading-relaxed">
              واجه النظام خطأ تقنياً أثناء معالجة الطلب. يمكنك إعادة تحميل الصفحة للمتابعة بأمان.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-[#0B1210] font-bold rounded-lg transition-colors"
            >
              إعادة تحميل الصفحة
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
