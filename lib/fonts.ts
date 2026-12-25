import localFont from "next/font/local";

export const sans = localFont({
  src: "../assets/fonts/instrument-sans.woff2",
  weight: "400 700",
  variable: "--font-instrument",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "75% 100%" }],
});
