import { Card } from '@/shared/ui/layout';
import { useLang } from '@/shared/lib/localization';

export default function AboutApp() {
  const APP_VERSION = import.meta.env.VITE_APP_VERSION || '1.2.0';
  const BUILD_DATE = import.meta.env.VITE_BUILD_DATE || '01.06.2026';
  const { t } = useLang();

  return (
    <Card variant="raised" className="flex w-full flex-col gap-5">
      <div className="flex flex-col gap-4">
        <h3 className="text-muted tracking-wide uppercase">{t.settings.app.title}</h3>

        <div className="flex flex-col gap-3">
          <div className="text-body flex items-center justify-between py-0.5">
            <span className="text-foreground-muted">{t.settings.app.version}</span>
            <span className="text-foreground-muted">{APP_VERSION}</span>
          </div>

          <div className="text-body flex items-center justify-between py-0.5">
            <span className="text-foreground-muted">{t.settings.app.date}</span>
            <span className="text-foreground-muted">{BUILD_DATE}</span>
          </div>
        </div>

        <div className="flex flex-col gap-4 pt-1">
          <a href="#" className="text-body hover:text-primary w-fit transition-colors">
            {t.settings.app.documents.terms}
          </a>
          <a href="#" className="text-body hover:text-primary w-fit transition-colors">
            {t.settings.app.documents.privacy}
          </a>
          <a href="#" className="text-body hover:text-primary w-fit transition-colors">
            {t.settings.app.documents.licenses}
          </a>
        </div>
      </div>

      <hr className="border-border/40" />

      <div className="flex flex-col gap-4">
        <h3 className="text-muted tracking-wide uppercase">{t.settings.app.support.title}</h3>

        <div className="flex flex-col gap-4">
          <a
            href="#"
            className="text-body hover:text-primary flex items-center justify-between transition-colors"
          >
            <span>{t.settings.app.support.help}</span>
            <svg
              className="text-foreground-muted h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"
              />
            </svg>
          </a>

          <a
            href="#"
            className="text-body hover:text-primary flex items-center justify-between transition-colors"
          >
            <span>{t.settings.app.support.contact}</span>
            <svg
              className="text-foreground-muted h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"
              />
            </svg>
          </a>

          <a
            href="#"
            className="text-body hover:text-primary flex items-center justify-between transition-colors"
          >
            <span>{t.settings.app.support.feedback}</span>
            <svg
              className="text-foreground-muted h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"
              />
            </svg>
          </a>
        </div>
      </div>
    </Card>
  );
}
