import { describe, expect, it } from "vitest";
import { leadsFromCsv, parseCsv } from "@/lib/csv";
import { toCsv } from "@/lib/format";

describe("csv", () => {
  it("keeps commas, quotes and line breaks inside quoted cells", () => {
    expect(parseCsv('name,notes\r\n"Gupta, Aman","said ""yes""\nthen left"\r\n\r\n')).toEqual([
      ["name", "notes"],
      ["Gupta, Aman", 'said "yes"\nthen left'],
    ]);
  });

  it("matches columns by heading and leaves out rows without a phone", () => {
    const { leads, skipped } = leadsFromCsv("Mobile Number,Full Name,Product\n9829012345,Neha,Printer\n,Ravi,Laptop");
    expect(leads).toEqual([{ name: "Neha", phone: "9829012345", email: "", product_interest: "Printer", source: "manual" }]);
    expect(skipped).toBe(1);
  });

  it("says which required column is missing", () => {
    expect(leadsFromCsv("name,city\nNeha,Jaipur").missing).toEqual(["phone"]);
  });

  it("stops spreadsheet formulas in exports", () => {
    expect(toCsv(["Name"], [["=1+1"]])).toBe('"Name"\r\n"\'=1+1"');
  });
});
