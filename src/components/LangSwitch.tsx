import { useTranslation } from 'react-i18next';

export default function LangSwitch() {
  const { i18n } = useTranslation();

  const toggleLang = () => {
    const newLang = i18n.language === 'zh' ? 'en' : 'zh';
    i18n.changeLanguage(newLang);
  };

  return (
    <button
      onClick={toggleLang}
      className="px-4 py-2 rounded-lg bg-brand-surface border border-white/10 hover:border-brand-cyan transition-colors text-sm font-medium"
    >
      {i18n.language === 'zh' ? 'EN' : '中文'}
    </button>
  );
}
