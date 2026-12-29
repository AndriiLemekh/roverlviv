import { useTranslation } from 'react-i18next';

// Stations and tariffs come from the API with both names; returns a function that picks the current one.
export function useLocalizedName() {
  const { i18n } = useTranslation();

  return (item) => (i18n.language === 'uk' ? item.nameUk : item.nameEn);
}
