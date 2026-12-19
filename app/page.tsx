import { AuthDialog } from "@/components/auth-dialog"
import styles from "./page.module.css"

const navigationItems = ["Nav 1", "Nav 2", "Nav 3", "Nav 4"]

export default function Page() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <a
            className={styles.brandMark}
            href="#hero"
            aria-label="Purple Merit home"
          />

          <nav className={styles.navigation} aria-label="Main navigation">
            {navigationItems.map((item) => (
              <a className={styles.navigationLink} href="#hero" key={item}>
                {item}
              </a>
            ))}
          </nav>

          <AuthDialog />
        </div>
      </header>

      <main className={styles.main}>
        <section className={styles.hero} id="hero" aria-labelledby="hero-title">
          <p className={styles.eyebrow}>PLACEHOLDER EYEBROW TEXT</p>
          <h1 className={styles.heading} id="hero-title">
            <span>Lo-Fi Dummy Headline Goes</span> <span>Here</span>
          </h1>
          <p className={styles.supportingCopy} id="supporting-copy">
            Placeholder supporting copy for the dummy landing page. This text
            stands in for real messaging until content is finalized.
          </p>
          <div className={styles.heroActions}>
            <a className={styles.primaryAction} href="#image-placeholder">
              Get Started
            </a>
            <a className={styles.secondaryAction} href="#supporting-copy">
              Learn More
            </a>
          </div>
          <div
            className={styles.imagePlaceholder}
            id="image-placeholder"
            role="img"
            aria-label="Image placeholder"
          >
            IMAGE PLACEHOLDER
          </div>
        </section>
      </main>
    </div>
  )
}
