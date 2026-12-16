import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const output = new URL("../../docs/", import.meta.url);
const contact = await readFile(new URL("sonovade/contact/index.html", output), "utf8");

test("dedicated contact has only Sonovade inquiry types and existing EmailJS fields", () => {
  assert.match(contact, /rel="canonical" href="https:\/\/codell.jp\/sonovade\/contact\/"/);
  assert.match(contact, /data-product="sonovade"/);
  assert.equal([...contact.matchAll(/type="radio"/g)].length, 3);
  for (const label of ["無料相談・画面を見てみたい", "資料を請求したい", "その他の質問"]) {
    assert.ok(contact.includes(label), `missing inquiry option: ${label}`);
  }
  assert.doesNotMatch(contact, /見積もり依頼|見積もりを依頼したい|自社で利用する場合の見積もりがほしい/);
  for (const field of ["company_name", "monthly_renovation_count", "job_title", "name", "email", "type", "discovery_source", "discovery_other", "message"]) {
    assert.match(contact, new RegExp(`name="${field}"`));
  }
  assert.doesNotMatch(contact, /KiDUKiについて|プロダクト開発相談|Codellを知ったきっかけ/);
  assert.match(contact, /ソノバデを知ったきっかけ/);
  assert.doesNotMatch(contact.match(/<textarea[^>]+>/)[0], /required/);
  for (const field of ["company_name", "job_title", "name"]) {
    assert.match(contact.match(new RegExp(`<(?:input|select)[^>]*name="${field}"[^>]*>`))[0], /required/);
  }
  assert.match(contact, /姓名/);
  assert.doesNotMatch(contact, /name="employee_count"|name="department"/);
  assert.doesNotMatch(contact, /お名前|任意|field-required/);
});

test("LP and contact omit pricing and support press referrals", async () => {
  assert.match(contact, /プレスリリース（PR TIMESなど）/);
  assert.match(contact, /100〜299件.*300〜499件.*500件以上/s);
  for (const page of ["sonovade/index.html", "sonovade/contact/index.html"]) {
    const html = await readFile(new URL(page, output), "utf8");
    assert.doesNotMatch(html, /contact\.html\?product=sonovade/);
    assert.match(html, /href="\/sonovade\/contact\/\?request=consultation"/);
    assert.match(html, /href="\/sonovade\/contact\/\?request=brochure"/);
    assert.doesNotMatch(html, /料金|sonovade\/pricing/);
  }
});

test("corporate contact retains its product options and required message", async () => {
  const html = await readFile(new URL("contact/index.html", output), "utf8");
  assert.match(html, /KiDUKiについて/);
  assert.match(html, /Codellを知ったきっかけ/);
  assert.match(html.match(/<textarea[^>]+>/)[0], /required/);
  assert.doesNotMatch(html, /type="radio"/);
  assert.doesNotMatch(html, /name="employee_count"|name="department"|name="job_title"/);
  assert.doesNotMatch(html.match(/<input[^>]*name="company_name"[^>]*>/)[0], /required/);
});
