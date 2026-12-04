-- Careers: job ads are articles in the category "Karriera" (title, summary, subtitle = type and place, expiry = deadline),
-- applications go to the form "careers" (Admin › Forms). Both of its emails are off until PIPS turns them on.
WITH c AS (
  INSERT INTO "Category" (position, "isActive")
  SELECT 100, true WHERE NOT EXISTS (SELECT 1 FROM "CategoryTranslation" WHERE slug = 'karriera' AND lang = 'sq')
  RETURNING id
)
INSERT INTO "CategoryTranslation" ("categoryId", lang, name, slug, description)
SELECT c.id, t.lang::"Lang", t.name, t.slug, t.description
FROM c CROSS JOIN (VALUES
  ('sq', 'Karriera', 'karriera', 'Pozitat e hapura në PIPS. Afati i aplikimit është data e skadimit të artikullit.'),
  ('en', 'Careers', 'careers', 'Open positions at PIPS. The application deadline is the article''s expiry date.')
) AS t(lang, name, slug, description);

INSERT INTO "Form" (key, lang, title, "isOpen", "isBackup", settings)
VALUES ('careers', 'sq', 'Karriera: aplikime dhe CV', true, false, '{"requiredText": "*"}')
ON CONFLICT (key) DO NOTHING;

INSERT INTO "FormField" ("formId", code, type, label, required, "sortOrder", properties, sensitivity)
SELECT f.id, x.code, x.type::"FieldType", x.label, x.required, x.ord, x.props::jsonb, x.sens::"Sensitivity"
FROM "Form" f
CROSS JOIN (VALUES
  ('name',  'TEXT',     'Emri dhe mbiemri', true,  1, '{"FP_MaxLength": "200"}', 'PII'),
  ('email', 'EMAIL',    'Email',            true,  2, '{}', 'PII'),
  ('phone', 'TEXT',     'Telefoni',         false, 3, '{"FP_MaxLength": "40"}', 'PII'),
  ('role',  'TEXT',     'Pozita',           true,  4, '{"FP_MaxLength": "300"}', 'NONE'),
  ('cv',    'FILE',     'CV',               true,  5, '{"FP_FileExtension": "application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document", "FP_ValidateFileExtension": "1"}', 'PII'),
  ('note',  'TEXTAREA', 'Letër shoqëruese', false, 6, '{"FP_MaxLength": "4000"}', 'NONE')
) AS x(code, type, label, required, ord, props, sens)
WHERE f.key = 'careers'
ON CONFLICT ("formId", code) DO NOTHING;

INSERT INTO "FormEmailAction" ("formId", kind, "toAddresses", "toFieldCode", subject, "bodyHtml", enabled)
SELECT f.id, a.kind::"EmailActionKind", a.addr, a.field, a.subject, a.body, false
FROM "Form" f
CROSS JOIN (VALUES
  ('NOTIFY', 'info@pips-ks.org', NULL, 'PIPS: aplikim i ri për punë', '<p>Një aplikim i ri ka ardhur nga faqja Karriera.</p>'),
  ('CONFIRM', NULL, 'email', 'PIPS: e morëm aplikimin tuaj', '<p>Përshëndetje [name],</p><p>Faleminderit për aplikimin për pozitën [role]. E kemi pranuar CV-në tuaj dhe do t''ju kontaktojmë nëse profili juaj përputhet me pozitën.</p><p>PIPS</p>')
) AS a(kind, addr, field, subject, body)
WHERE f.key = 'careers'
  AND NOT EXISTS (SELECT 1 FROM "FormEmailAction" e WHERE e."formId" = f.id);
