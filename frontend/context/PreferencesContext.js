import React, { createContext, useEffect, useMemo, useState } from 'react';

const PreferencesContext = createContext({ language: 'en', theme: 'light', setLanguage: () => {}, toggleTheme: () => {}, t: value => value });

const ar = {
  'Campus Events':'فعاليات الجامعة','Events':'الفعاليات','About':'عن المنصة','Contact':'تواصل معنا','Dashboard':'لوحة التحكم','Admin':'الإدارة',
  'Login':'تسجيل الدخول','Sign Up':'إنشاء حساب','Profile':'الملف الشخصي','My Events':'فعالياتي','Logout':'تسجيل الخروج',
  'Explore':'استكشف','About Penta':'عن PentaX','Join Us':'انضم إلينا','Account':'الحساب','Privacy':'الخصوصية','Terms':'الشروط',
  'Make every campus moment count.':'اجعل لكل لحظة جامعية قيمة.','Discover workshops, career opportunities, sports, and social experiences happening across your university community.':'اكتشف ورش العمل والفرص المهنية والرياضية والاجتماعية في مجتمعك الجامعي.',
  'Explore Events':'استكشف الفعاليات','Join Penta':'انضم إلى PentaX','Create an Event':'أنشئ فعالية','My Registrations':'تسجيلاتي','Admin Dashboard':'لوحة الإدارة',
  'Free to browse. Sign in only when you are ready to register.':'التصفح متاح للجميع، وسجّل الدخول عندما تريد التسجيل في فعالية.',
  'What is happening?':'ماذا يحدث الآن؟','Live':'مباشر','approved events available now':'فعاليات معتمدة متاحة الآن','Event categories':'تصنيفات الفعاليات','Campus community':'مجتمع جامعي',
  'Built for campus life':'مصمم للحياة الجامعية','Everything you need to stay connected':'كل ما تحتاجه لتبقى متصلًا','Penta brings students, organizers, and campus teams together in one simple events platform.':'تجمع PentaX الطلبة والمنظمين والفرق الجامعية في منصة فعاليات واحدة وسهلة.',
  'Discover':'اكتشف','Connect':'تواصل','Create':'أنشئ','Find relevant events by category, date, or a quick search.':'اعثر على الفعاليات حسب التصنيف أو التاريخ أو البحث السريع.','Register for experiences and keep all your plans in one place.':'سجّل في الفعاليات واحتفظ بخططك في مكان واحد.','Organizers can publish events and manage campus participation.':'يمكن للمنظمين نشر الفعاليات وإدارة المشاركة الجامعية.',
  'Upcoming opportunities':'فرص قادمة','Explore campus events':'استكشف فعاليات الجامعة','Open to everyone to browse. Registration requires a student account.':'التصفح متاح للجميع، والتسجيل في الفعالية يتطلب حساب طالب.','events':'فعالية',
  'No events available yet':'لا توجد فعاليات متاحة حاليًا','New campus experiences will appear here once they are approved.':'ستظهر الفعاليات الجديدة هنا بعد اعتمادها.','Ready to take part?':'هل أنت مستعد للمشاركة؟','Your next campus experience starts here.':'تجربتك الجامعية القادمة تبدأ هنا.','Join your campus community today.':'انضم إلى مجتمعك الجامعي اليوم.','Browse Events':'تصفح الفعاليات','Create Free Account':'أنشئ حسابًا مجانيًا'
};

export function PreferencesProvider({ children }) {
  const [language, setLanguage] = useState('en');
  const [theme, setTheme] = useState('light');
  useEffect(() => {
    const savedLanguage = localStorage.getItem('pentax-language');
    const savedTheme = localStorage.getItem('pentax-theme');
    if (savedLanguage === 'ar') setLanguage('ar');
    if (savedTheme === 'dark') setTheme('dark');
  }, []);
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('pentax-language', language);
    localStorage.setItem('pentax-theme', theme);
  }, [language, theme]);
  const value = useMemo(() => ({ language, theme, setLanguage, toggleTheme: () => setTheme(value => value === 'dark' ? 'light' : 'dark'), t: text => language === 'ar' ? (ar[text] || text) : text }), [language, theme]);
  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export default PreferencesContext;
