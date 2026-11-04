import styles from "./embedded-scroll-area.css?raw";
import runtime from "./embedded-scroll-runtime.js?raw";
import { scrollMetrics } from "./scroll-metrics";

export const embeddedScrollAreaStyles = styles.replace(/\r\n?/g, "\n");
/** All code is library-owned and self-contained; an opaque frame needs no imports/network access. */
export const embeddedScrollAreaScript = `(function () { const scrollMetrics = ${scrollMetrics.toString()};\n${runtime.replace(/\r\n?/g, "\n")}\n})();`;
