let englishNumerals = false;
export function setAdminNumerals(value: "fa" | "en") {
  englishNumerals = value === "en";
}
export const number = (value: number, english = englishNumerals) =>
  new Intl.NumberFormat(english ? "en-US" : "fa-AF").format(value);
export const money = (value: number) => `${number(value)} افغانی`;
export const date = (value: string, withTime = false) => {
  try {
    return new Intl.DateTimeFormat("fa-AF-u-ca-persian", {
      numberingSystem: englishNumerals ? "latn" : "arabext",
      timeZone: "Asia/Kabul",
      year: "numeric",
      month: "short",
      day: "numeric",
      ...(withTime ? ({ hour: "2-digit", minute: "2-digit" } as const) : {}),
    }).format(new Date(value));
  } catch {
    return "—";
  }
};
