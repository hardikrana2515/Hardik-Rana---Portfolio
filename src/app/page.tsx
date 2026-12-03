import { ProbeLifecycleHarness } from "@/components/foundation/ProbeLifecycleHarness";
import styles from "./page.module.css";

export default function HomePage() {
  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>PRT-00 / Foundation Verification</p>
        <h1 className={styles.title}>Development Environment Ready</h1>
        <p className={styles.subtitle}>
          Neutral server-rendered verification interface. No production hero,
          identity transformation, or exhibition layout is active at this gate.
        </p>
      </header>

      <div className={styles.panel}>
        <ProbeLifecycleHarness />
      </div>

      <footer className={styles.footer}>
        <a className={styles.link} href="#main-content">
          Return to top
        </a>
      </footer>
    </div>
  );
}
