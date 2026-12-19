import styles from "./dashboard-skeleton.module.css"

export function DashboardSkeleton({
  title,
  description,
}: {
  title: string
  description: string
}) {
  return (
    <section className={styles.page}>
      <header>
        <h1>{title}</h1>
        <p>{description}</p>
      </header>
      <div aria-hidden="true" className={styles.metrics}>
        {Array.from({ length: 4 }, (_, index) => (
          <div className={styles.card} key={index}>
            <i />
            <b />
          </div>
        ))}
      </div>
      <div aria-hidden="true" className={styles.panels}>
        {Array.from({ length: 2 }, (_, index) => (
          <div className={styles.panel} key={index}>
            {Array.from({ length: 6 }, (_, line) => (
              <i key={line} />
            ))}
          </div>
        ))}
      </div>
    </section>
  )
}
