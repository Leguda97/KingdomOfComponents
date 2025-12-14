export function toCzMessage(msg) {
    const m = String(msg || "").toLowerCase();

    if (!m) return "Nastala chyba.";

    if (m.includes("invalid credentials")) return "Neplatné jméno nebo heslo.";
    if (m.includes("failed to load")) return "Nepodařilo se načíst data.";
    if (m.includes("not authenticated")) return "Nejste přihlášen(a).";
    if (m.includes("forbidden")) return "Nemáte oprávnění k této akci.";
    if (m.includes("build validation")) return "Sestava není validní (zkontrolujte požadavky).";
    if (m.includes("out of stock")) return "Nedostatek zboží na skladě.";
    if (m.includes("not found")) return "Požadovaný záznam nebyl nalezen.";
    if (m.includes("username already exists")) return "Uživatelské jméno je již obsazeno.";
    if (m.includes("email already exists")) return "E-mail je již použitý.";

    // fallback: původní message (aspoň něco)
    return msg;
}
