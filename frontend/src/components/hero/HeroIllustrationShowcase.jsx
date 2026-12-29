import HeroIllustration from './HeroIllustration';
import { PromptEngineeringIllustration, TextCheckerIllustration, TranslatorIllustration } from './ToolIllustrations';

/** Insert this section into the existing development-only UiKit page. */
export default function HeroIllustrationShowcase() {
  return (
    <section className="ea-hero-showcase" aria-label="Hero illustration gallery">
      <h2>Hero illustration</h2>
      <p>Rights-safe inline liquid glass illustration fallback with responsive compositions.</p>
      {['desktop', 'mobile'].map((layout) => (
        <div key={layout} className={`ea-hero-showcase__group ea-hero-showcase__group--${layout}`}>
          <h3>{layout === 'desktop' ? 'Desktop' : 'Mobile'} composition</h3>
          <div className="ea-hero-showcase__grid">
            {['light', 'dark'].map((theme) => (
              <figure key={theme}>
                <HeroIllustration theme={theme} layout={layout} />
                <figcaption>{theme === 'light' ? 'Light' : 'Dark'} appearance</figcaption>
              </figure>
            ))}
          </div>
        </div>
      ))}
      <div className="ea-hero-showcase__tools">
        {[
          ['Translator', TranslatorIllustration],
          ['Text Checker', TextCheckerIllustration],
          ['Prompt Engineering', PromptEngineeringIllustration],
        ].map(([label, Illustration]) => (
          <section className="ea-tool-showcase" key={label} aria-label={`${label} illustration`}>
            <h3>{label}</h3>
            <div className="ea-tool-showcase__themes">
              <figure><div className="ea-tool-showcase__surface"><Illustration /></div><figcaption>Light appearance</figcaption></figure>
              <figure><div className="ea-tool-showcase__surface" data-theme="dark"><Illustration /></div><figcaption>Dark appearance</figcaption></figure>
            </div>
          </section>
        ))}
      </div>
    </section>
  );
}
