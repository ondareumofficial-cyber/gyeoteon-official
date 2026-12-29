import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PhoneInquiry } from "../components/phone-inquiry";
import { SiteFooter } from "../components/site-footer";

const PHONE_MARKERS = ["01049343828", "010-4934-3828", "4934", "3828", "tel:010"];

function expectNoPhoneDigits(html: string) {
  for (const marker of PHONE_MARKERS) {
    expect(html).not.toContain(marker);
  }
}

describe("footer phone privacy", () => {
  it("keeps the representative name and call button without phone digits in initial markup", () => {
    const footerHtml = renderToStaticMarkup(createElement(SiteFooter));
    const buttonHtml = renderToStaticMarkup(createElement(PhoneInquiry));

    expect(footerHtml).toContain("대표 강에버");
    expect(footerHtml).toContain("전화 문의");
    expect(footerHtml).toContain("mailto:ongyeot.official@gmail.com");
    expect(footerHtml.match(/mailto:ongyeot\.official@gmail\.com/g)).toHaveLength(1);
    expect(buttonHtml).toContain("전화 문의");
    expect(buttonHtml).not.toContain("href=");
    expectNoPhoneDigits(footerHtml);
    expectNoPhoneDigits(buttonHtml);
  });

  it("keeps the phone parts split in the client component source", () => {
    const source = readFileSync(resolve("components/phone-inquiry.tsx"), "utf8");
    expect(source).toContain('["010", "4934", "3828"]');
    expect(source).not.toContain("01049343828");
    expect(source).not.toContain("010-4934-3828");
    expect(source).not.toContain('href="tel:');
  });
});
