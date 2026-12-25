import localFont from "next/font/local";

/** Only the software side uses it, so only that route downloads it. */
export const mono = localFont({
  src: "../assets/fonts/martian-mono.woff2",
  weight: "100 800",
  variable: "--font-martian",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "75% 112.5%" }],
});
