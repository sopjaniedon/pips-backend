/* PIPS Admin — organisation and system: contact inbox (DNN Feedback), users and roles, my account, settings
   (site, contact form, page SEO, redirects), audit log, feature flags. */
(function () {
  "use strict";
  const { $, $$, esc, icon, pill, statusPill, avatar, field, input, select, toggle, empty, pageHead, locked, loading, pager, toast, drawer, modal, confirmBox, menu, route, setQuery, api, apiFail, can, fmtD, fmtDT, ago } = A;

  /* ---------- Inbox ---------- */
  route(/^\/inbox$/, async (v, _, q, live) => {
    if (!can("contact.view")) { v.innerHTML = locked("the inbox"); return; }
    loading(v);
    const f = q.f || "inbox";
    const params = new URLSearchParams({ page: q.page || 1, pageSize: 30 });
    if (f === "unread") params.set("unread", "1");
    if (f === "spam") params.set("spam", "1");
    if (f === "all") params.set("spam", "all");
    if (q.q) params.set("q", q.q);
    const d = await api("GET", "/contact?" + params);
    const cur = q.m ? await api("GET", "/contact/" + q.m).catch(() => null) : null;
    if (!live()) return;
    if (cur) A.refreshCounts();
    const pg = pager(d, p => setQuery({ page: p }));
    v.innerHTML = `${pageHead("Inbox", "Messages from the contact form. A copy of each is emailed to the address set under Settings › Contact form.")}
      <div class="card-a" style="display:grid;grid-template-columns:minmax(260px,380px) minmax(0,1fr);min-height:560px">
        <div style="border-right:1px solid var(--ad-line);display:flex;flex-direction:column;min-width:0">
          <div class="toolbar"><div class="seg">${[["inbox", "Inbox"], ["unread", "Unread"], ["spam", "Spam"], ["all", "All"]].map(([k, l]) => `<button type="button" data-f="${k}" aria-pressed="${f === k}">${l}${k === "unread" ? `<span class="n">${d.unread}</span>` : ""}</button>`).join("")}</div>
            <form class="search" id="iq" style="min-width:0;max-width:none">${icon("search", "i-sm")}<input class="input" type="search" name="q" value="${esc(q.q || "")}" placeholder="Search messages…"></form></div>
          <div style="overflow-y:auto;flex:1">${d.items.length ? d.items.map(m => `<a href="#/inbox?f=${f}${q.q ? "&q=" + encodeURIComponent(q.q) : ""}&page=${d.page}&m=${m.id}" class="task" style="${cur && cur.id === m.id ? "background:var(--gold-wash)" : ""}"><span class="avatar ${m.readAt ? "gray" : ""}">${esc(A.initials(m.name || m.email))}</span><span class="grow" style="min-width:0"><b style="${m.readAt ? "font-weight:500" : ""}">${esc(m.name || m.email)}</b><small style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(m.subject || m.excerpt)}</small></span><small class="nowrap">${ago(m.createdAt)}</small></a>`).join("") : `<div class="card-b">${empty("No messages", "Nothing here.")}</div>`}</div>
          ${pg.html}
        </div>
        <div style="min-width:0">${cur ? `<div class="card-h"><div class="grow"><h2>${esc(cur.subject || "(no subject)")}</h2><div class="sub">${esc(cur.name || "")} &lt;${esc(cur.email)}&gt; · ${fmtDT(cur.createdAt)} · ${cur.lang.toUpperCase()}${cur.legacyId ? " · from the old site" : ""}</div></div>
            <div class="actions">${cur.spamFlag ? pill("Spam", "bad") : ""}<a class="btn btn-secondary btn-sm" href="mailto:${esc(cur.email)}?subject=${encodeURIComponent("Re: " + (cur.subject || "PIPS"))}">${icon("reply", "i-sm")} Reply</a><button class="icon-btn" data-more aria-label="More">${icon("more", "i-sm")}</button></div></div>
            <div class="card-b"><div style="white-space:pre-wrap;color:var(--ink);line-height:1.7">${esc(cur.message)}</div>
            ${cur.phone || cur.street || cur.city ? `<dl class="kv" style="margin-top:20px">${cur.phone ? `<dt>Phone</dt><dd>${esc(cur.phone)}</dd>` : ""}${cur.street ? `<dt>Address</dt><dd>${esc(cur.street)}</dd>` : ""}${cur.city ? `<dt>City</dt><dd>${esc(cur.city)}</dd>` : ""}</dl>` : ""}</div>`
          : `<div class="card-b">${empty("No message selected", "Choose a message on the left.")}</div>`}</div>
      </div>`;
    pg.bind(v);
    $$("[data-f]", v).forEach(b => b.onclick = () => setQuery({ f: b.dataset.f === "inbox" ? "" : b.dataset.f, m: "", page: "" }));
    $("#iq", v).onsubmit = e => { e.preventDefault(); setQuery({ q: e.target.q.value.trim(), m: "", page: "" }); };
    const more = $("[data-more]", v);
    if (more && cur) more.onclick = e => menu(e.currentTarget, `<button type="button" data-a="spam">${icon("alert", "i-sm")} ${cur.spamFlag ? "Not spam" : "Mark as spam"}</button><button type="button" data-a="unread">${icon("mail", "i-sm")} Mark as unread</button><button type="button" data-a="del">${icon("trash", "i-sm")} Delete</button>`, m => {
      $$("[data-a]", m).forEach(b => b.onclick = async () => {
        const a = b.dataset.a;
        try {
          if (a === "spam") { await api("PATCH", "/contact/" + cur.id, { spamFlag: !cur.spamFlag }); toast(cur.spamFlag ? "Moved to the inbox" : "Marked as spam"); setQuery({ m: "" }); }
          if (a === "unread") { await api("PATCH", "/contact/" + cur.id, { read: false }); toast("Marked as unread"); setQuery({ m: "" }); }
          if (a === "del") confirmBox({ title: "Delete this message?", text: "It is removed from the inbox.", ok: "Delete", danger: true, async onOk() { try { await api("DELETE", "/contact/" + cur.id); toast("Deleted"); setQuery({ m: "" }); } catch (ex) { apiFail(ex); } } });
          A.refreshCounts();
        } catch (ex) { apiFail(ex); }
      });
    });
  });

  /* ---------- Users and roles ---------- */
  const ROLE_HELP = {
    administrator: "Everything, including users, settings, deleting applications and the form builder.",
    editor: "Website content in both languages, and School of Politics applications (view, edit, export, reveal passport details).",
    translator_en: "English translations of articles and English text blocks only.",
  };
  route(/^\/users$/, async (v, _, __, live) => {
    if (!can("users.manage")) { v.innerHTML = locked("users & roles"); return; }
    loading(v);
    const d = await api("GET", "/users");
    if (!live()) return;
    const self = A.me().id;
    v.innerHTML = `${pageHead("Users & roles", "Staff accounts. Accounts imported from the old site get an email to choose a password; old DNN passwords were not carried over.", `<button class="btn btn-primary" id="invite">${icon("plus", "i-sm")} Invite user</button>`)}
      <div class="card-a"><table class="tbl"><thead><tr><th>User</th><th>Roles</th><th>Status</th><th>Last sign-in</th><th></th></tr></thead><tbody>
        ${d.items.map(u => `<tr><td><div class="person-cell">${avatar(u.displayName, u.id === self ? "ink" : "gray")}<div><span class="t-title">${esc(u.displayName)}${u.id === self ? " (you)" : ""}</span><span class="t-sub">${esc(u.email)}${u.username !== u.email ? ` · ${esc(u.username)}` : ""}</span></div></div></td>
          <td>${u.isSuperUser ? pill("Host", "ink", true) + " " : ""}${u.roles.map(r => pill(A.ROLE_NAME[r] || r, "gray", true)).join(" ") || '<span class="small">None</span>'}</td>
          <td>${statusPill(u.status)}${u.status === "INVITED" ? `<span class="t-sub">${u.hasPassword ? "" : "No password yet"}</span>` : ""}</td><td>${u.lastLoginAt ? ago(u.lastLoginAt) : "—"}</td>
          <td class="right"><button class="icon-btn" data-u="${u.id}" aria-label="Edit">${icon("edit", "i-sm")}</button></td></tr>`).join("")}
      </tbody></table></div>
      <div class="card-a"><div class="card-h"><h2>Roles</h2></div><div class="card-b"><dl class="kv">${d.roles.map(r => `<dt>${esc(r.name)}</dt><dd>${esc(ROLE_HELP[r.key] || "")}</dd>`).join("")}</dl></div></div>`;
    const roleChecks = sel => d.roles.map(r => `<label class="check"><input type="checkbox" name="role" value="${r.key}" ${sel.includes(r.key) ? "checked" : ""}> <span><b>${esc(r.name)}</b><small style="display:block;color:var(--slate)">${esc(ROLE_HELP[r.key] || "")}</small></span></label>`).join("");
    $("#invite", v).onclick = () => modal({ title: "Invite user", body: `<div class="form-stack">${field("Name", input("displayName", ""), { req: true })}${field("Email", input("email", "", 'type="email"'), { req: true })}${field("Roles", `<div class="check-list">${roleChecks(["editor"])}</div>`)}<p class="small" style="margin:0">They get an email with a link (valid 7 days) to choose a password.</p></div>`,
      foot: `<button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary" data-ok>${icon("send", "i-sm")} Send invite</button>`,
      onMount(el, o) {
        $("[data-ok]", el).onclick = async () => {
          const name = $("[name=displayName]", el).value.trim(), email = $("[name=email]", el).value.trim();
          let bad = false;
          [["displayName", !!name], ["email", /^\S+@\S+\.\S+$/.test(email)]].forEach(([k, ok]) => { $(`[name=${k}]`, el).closest(".field").classList.toggle("is-error", !ok); bad = bad || !ok; });
          if (bad) return;
          try { await api("POST", "/users", { displayName: name, email, roles: $$("[name=role]:checked", el).map(x => x.value) }); o.close(); toast(`Invitation sent to ${email}`); A.render(); } catch (ex) { apiFail(ex); }
        };
      } });
    $$("[data-u]", v).forEach(b => b.onclick = () => {
      const u = d.items.find(x => x.id === +b.dataset.u);
      drawer({ title: esc(u.displayName), body: `<div class="form-stack">
          ${field("Name", input("displayName", u.displayName), { req: true })}
          ${field("Email", input("email", u.email, 'type="email"'), { req: true })}
          ${field("Roles", `<div class="check-list">${roleChecks(u.roles)}</div>`)}
          ${field("Status", select("status", [["ACTIVE", "Active"], ["INVITED", "Invited (no password yet)"], ["DISABLED", "Disabled"]], u.status, u.id === self ? "disabled" : ""), { help: "Disabling signs the user out at once." })}
          ${u.status !== "DISABLED" ? `<div><button class="btn btn-secondary btn-sm" data-inv>${icon("send", "i-sm")} ${u.hasPassword ? "Send password reset link" : "Send invitation again"}</button></div>` : ""}
          <p class="small" style="margin:0">Created ${fmtD(u.createdAt)} · last sign-in ${u.lastLoginAt ? fmtDT(u.lastLoginAt) : "never"}</p></div>`,
        foot: `<button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary" data-ok>Save</button>`,
        onMount(el, o) {
          const inv = $("[data-inv]", el); if (inv) inv.onclick = async () => { try { await api("POST", `/users/${u.id}/invite`); toast("Email sent"); } catch (ex) { apiFail(ex); } };
          $("[data-ok]", el).onclick = async () => {
            const body = { displayName: $("[name=displayName]", el).value.trim(), email: $("[name=email]", el).value.trim(), roles: $$("[name=role]:checked", el).map(x => x.value) };
            if (u.id !== self) body.status = $("[name=status]", el).value;
            if (body.status === u.status) delete body.status;
            try { await api("PUT", `/users/${u.id}`, body); o.close(); toast("Saved"); A.render(); } catch (ex) {
              if (ex.body && ex.body.error === "self") return toast("You can't remove your own administrator role or disable yourself.", null, "bad");
              if (ex.body && ex.body.error === "noPassword") return toast("This user has not set a password yet: send the invitation instead.", null, "bad");
              apiFail(ex);
            }
          };
        } });
    });
  });

  /* ---------- My account ---------- */
  route(/^\/account$/, (v) => {
    const u = A.me();
    v.innerHTML = `${pageHead("My account", esc(A.roleLabel()))}
      <div class="g g-2"><div class="card-a"><div class="card-h"><h2>Account</h2></div><div class="card-b"><div class="row" style="gap:14px">${avatar(u.displayName, "xl ink")}<div><b style="color:var(--ink);font-size:1rem">${esc(u.displayName)}</b><div class="small">${esc(u.email)}</div></div></div></div></div>
      <div class="card-a"><div class="card-h"><h2>Change password</h2></div><div class="card-b form-stack">
        ${field("Current password", '<input class="input" type="password" name="current" autocomplete="current-password">')}
        ${field("New password", '<input class="input" type="password" name="password" autocomplete="new-password">', { help: "At least 12 characters." })}
        ${field("Repeat new password", '<input class="input" type="password" name="password2" autocomplete="new-password">')}
        <div><button class="btn btn-primary" id="pw">Change password</button></div><p class="small" style="margin:0">Your other signed-in devices are signed out.</p></div></div></div>`;
    $("#pw", v).onclick = async () => {
      const d = A.formData(v);
      if (d.password.length < 12) return toast("Use at least 12 characters.", null, "bad");
      if (d.password !== d.password2) return toast("The new passwords are different.", null, "bad");
      try { await api("POST", "/auth/password", { current: d.current, password: d.password }); toast("Password changed"); $$("input[type=password]", v).forEach(x => { x.value = ""; }); }
      catch (ex) { toast(ex.body && ex.body.error === "badCredentials" ? "The current password is not correct." : ex.body && ex.body.reason === "containsName" ? "Don't use your name or email in the password." : "Choose another password.", null, "bad"); }
    };
  });

  /* ---------- Settings ---------- */
  route(/^\/settings$/, async (v, _, q, live) => {
    if (!can(["settings.manage", "redirects.manage"])) { v.innerHTML = locked("settings"); return; }
    const tabs = [...(can("settings.manage") ? [["site", "Site"], ["contact", "Contact form"], ["pages", "Pages"]] : []), ...(can("redirects.manage") ? [["redirects", "Redirects"]] : [])];
    const tab = tabs.some(t => t[0] === q.tab) ? q.tab : tabs[0][0];
    loading(v);
    v.innerHTML = `${pageHead("Settings", "Site-wide settings of pips-ks.org (DNN portal and page settings).")}<div class="card-a"><div class="atabs">${tabs.map(([k, l]) => `<button type="button" data-tab="${k}" aria-selected="${tab === k}">${l}</button>`).join("")}</div><div id="tab"></div></div>`;
    $$("[data-tab]", v).forEach(b => b.onclick = () => setQuery({ tab: b.dataset.tab, page: "", q: "" }));
    const box = $("#tab", v);
    const save = async (key, value) => { try { await api("PUT", "/settings/" + encodeURIComponent(key), { value }); toast("Saved"); } catch (ex) { apiFail(ex); } };

    if (tab === "site") {
      const s = await api("GET", "/settings");
      if (!live()) return;
      const two = (k, label, ta) => `<div class="g g-3">${["sq", "en", "sr"].map(l => field(`${label} (${l.toUpperCase()})`, ta ? `<textarea class="textarea" rows="3" name="${k}.${l}">${esc((s[k] || {})[l] || "")}</textarea>` : input(`${k}.${l}`, (s[k] || {})[l] || ""))).join("")}</div>`;
      box.innerHTML = `<div class="card-b form-stack" style="max-width:860px">
        ${field("Homepage hero", select("hero", [["video", "Video (the round-table film)"], ["carousel", "Carousel (featured slides)"]], s["home.hero"] || "video"), { help: "What the top of the homepage shows." })}
        ${two("site.name", "Site name")}${two("site.description", "Description for search engines", true)}${two("site.keywords", "Keywords")}${two("site.footerText", "Footer text")}
        <div class="g g-2">${Object.entries(Object.assign({ facebook: "", twitter: "" }, s["site.social"] || {})).map(([k, val]) => field(k.charAt(0).toUpperCase() + k.slice(1), input(`social.${k}`, val, 'type="url"'))).join("")}</div>
        ${field("Analytics code (head)", `<textarea class="textarea code" rows="6" name="analytics">${esc(s["analytics.headHtml"] || "")}</textarea>`, { help: "Added to the head of every public page, as DNN's “Page head text”." })}
        <div><button class="btn btn-primary" id="save">${icon("check", "i-sm")} Save</button></div></div>`;
      $("#save", box).onclick = async () => {
        const d = A.formData(box), pair = k => ({ sq: d[`${k}.sq`].trim() || null, en: d[`${k}.en`].trim() || null, sr: d[`${k}.sr`].trim() || null });
        for (const k of ["site.name", "site.description", "site.keywords", "site.footerText"]) await save(k, pair(k));
        const social = {}; Object.keys(d).filter(k => k.startsWith("social.") && d[k].trim()).forEach(k => { social[k.slice(7)] = d[k].trim(); });
        await save("site.social", social);
        await save("analytics.headHtml", d.analytics.trim() || null);
        await save("home.hero", d.hero === "carousel" ? "carousel" : "video");
      };
    }

    if (tab === "contact") {
      const s = await api("GET", "/settings");
      if (!live()) return;
      const cs = s["contact.settings"] || {};
      const FIELDS = [["name", "Name"], ["email", "Email"], ["telephone", "Phone"], ["street", "Address"], ["city", "City"], ["country", "Country"], ["subject", "Subject"], ["message", "Message"]];
      box.innerHTML = `<div class="card-b"><div class="g g-3">${["sq", "en", "sr"].map(l => { const c = cs[l] || (l === "sr" && cs.sq) || { fields: {} }; return `<div class="form-stack" data-l="${l}"><h3 style="margin:0">${{ sq: "Albanian page", en: "English page", sr: "Serbian page" }[l]}</h3>
          ${field("Send messages to", input("sendTo", c.sendTo || "", 'placeholder="info@pips-ks.org"'), { help: "Comma-separated addresses." })}
          ${field("Maximum message length", input("maxMessage", c.maxMessage || 1000, 'type="number" min="100" max="20000"'))}
          ${FIELDS.map(([k, lab]) => field(lab, select("f." + k, [["required", "Required"], ["optional", "Optional"], ["hidden", "Hidden"]], (c.fields || {})[k] || "hidden", k === "email" || k === "message" ? "disabled" : ""))).join("")}</div>`; }).join("")}</div>
        <div style="margin-top:14px"><button class="btn btn-primary" id="save">${icon("check", "i-sm")} Save</button></div></div>`;
      $("#save", box).onclick = () => {
        const out = {};
        $$("[data-l]", box).forEach(col => {
          const d = A.formData(col), prev = cs[col.dataset.l] || {};
          out[col.dataset.l] = { ...prev, sendTo: d.sendTo.trim() || null, maxMessage: Math.max(100, +d.maxMessage || 1000), fields: Object.fromEntries(FIELDS.map(([k]) => [k, k === "email" || k === "message" ? "required" : d["f." + k]])) };
        });
        save("contact.settings", out);
      };
    }

    if (tab === "pages") {
      const pages = await api("GET", "/pages");
      if (!live()) return;
      box.innerHTML = `<table class="tbl"><thead><tr><th>Page</th><th>Lang</th><th>Title</th><th>Description</th></tr></thead><tbody>${pages.map(p => `<tr class="is-click" data-p="${p.id}"><td class="code">${esc(p.routeKey)}</td><td>${p.lang.toUpperCase()}</td><td>${esc(p.title)}</td><td class="small">${esc((p.description || "").slice(0, 90))}</td></tr>`).join("")}</tbody></table>`;
      $$("[data-p]", box).forEach(tr => tr.onclick = () => {
        const p = pages.find(x => x.id === +tr.dataset.p);
        drawer({ title: `${esc(p.routeKey)} · ${p.lang.toUpperCase()}`, body: `<div class="form-stack">${field("Title", input("title", p.title, 'maxlength="300"'), { req: true })}${field("Description", `<textarea class="textarea" name="description" rows="4" maxlength="1000">${esc(p.description || "")}</textarea>`)}${field("Keywords", input("keywords", p.keywords || "", 'maxlength="1000"'))}</div>`,
          foot: `<button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary" data-ok>Save</button>`,
          onMount(el, o) { $("[data-ok]", el).onclick = async () => { const d = A.formData(el); if (!d.title.trim()) return; try { await api("PUT", "/pages/" + p.id, { title: d.title.trim(), description: d.description.trim() || null, keywords: d.keywords.trim() || null }); o.close(); toast("Saved"); A.render(); } catch (ex) { apiFail(ex); } }; } });
      });
    }

    if (tab === "redirects") {
      const params = new URLSearchParams({ page: q.page || 1, pageSize: 50 }); if (q.q) params.set("q", q.q);
      const d = await api("GET", "/redirects?" + params);
      if (!live()) return;
      const pg = pager(d, p => setQuery({ page: p }));
      box.innerHTML = `<div class="toolbar"><form class="search" id="rq">${icon("search", "i-sm")}<input class="input" type="search" name="q" value="${esc(q.q || "")}" placeholder="Search old or new address…"></form><span class="small">Article, category and document links of the old site are redirected automatically and are not listed here.</span><button class="btn btn-secondary btn-sm" id="add" style="margin-left:auto">${icon("plus", "i-sm")} Add redirect</button></div>
        <table class="tbl"><thead><tr><th>Old address</th><th>Goes to</th><th>Type</th><th class="right">Hits</th></tr></thead><tbody>${d.items.map(r => `<tr class="is-click" data-r="${r.id}"><td class="code">${esc(r.fromPath)}</td><td class="code">${esc(r.toPath || "—")}</td><td>${r.code === 410 ? pill("Gone (410)", "gray") : pill(String(r.code), "info", true)} <span class="small">${esc(r.source.toLowerCase())}</span></td><td class="right num">${r.hits}</td></tr>`).join("")}</tbody></table>${pg.html}`;
      pg.bind(box);
      $("#rq", box).onsubmit = e => { e.preventDefault(); setQuery({ q: e.target.q.value.trim(), page: "" }); };
      const form = r => drawer({ title: r ? "Edit redirect" : "New redirect", body: `<div class="form-stack">${field("Old address", input("fromPath", r ? r.fromPath : "", 'placeholder="/sq/Faqja-e-vjeter"'), { req: true, help: "Path only, starting with /." })}${field("Goes to", input("toPath", r ? r.toPath || "" : "", 'placeholder="/aktivitetet or https://…"'))}${field("Type", select("code", [["301", "Permanent (301)"], ["302", "Temporary (302)"], ["410", "Gone (410)"]], r ? String(r.code) : "301"))}</div>`,
        foot: `${r ? `<button class="btn btn-ghost" data-del style="margin-right:auto">${icon("trash", "i-sm")} Delete</button>` : ""}<button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary" data-ok>Save</button>`,
        onMount(el, o) {
          $("[data-ok]", el).onclick = async () => {
            const x = A.formData(el), body = { fromPath: x.fromPath.trim(), toPath: x.toPath.trim() || null, code: +x.code };
            if (!body.fromPath.startsWith("/")) return $("[name=fromPath]", el).closest(".field").classList.add("is-error");
            if (body.code !== 410 && !body.toPath) return $("[name=toPath]", el).closest(".field").classList.add("is-error");
            try { await api(r ? "PUT" : "POST", r ? "/redirects/" + r.id : "/redirects", body); o.close(); toast("Saved"); A.render(); } catch (ex) { apiFail(ex); }
          };
          const del = $("[data-del]", el); if (del) del.onclick = async () => { try { await api("DELETE", "/redirects/" + r.id); o.close(); toast("Deleted"); A.render(); } catch (ex) { apiFail(ex); } };
        } });
      $("#add", box).onclick = () => form(null);
      $$("[data-r]", box).forEach(tr => tr.onclick = () => form(d.items.find(r => r.id === +tr.dataset.r)));
    }
  });

  /* ---------- Audit log ---------- */
  route(/^\/audit$/, async (v, _, q, live) => {
    if (!can("audit.view")) { v.innerHTML = locked("the audit log"); return; }
    loading(v);
    const params = new URLSearchParams({ page: q.page || 1, pageSize: 50 });
    ["action", "entityType", "entityId"].forEach(k => q[k] && params.set(k, q[k]));
    const d = await api("GET", "/audit?" + params);
    if (!live()) return;
    const pg = pager(d, p => setQuery({ page: p }));
    v.innerHTML = `${pageHead("Audit log", "Every change and every access to applicant data. Entries can't be edited or deleted.")}
      <div class="card-a"><div class="toolbar">
        ${select("action", [["", "All actions"], ["submission.", "Applications"], ["submission.reveal", "Passport reveals"], ["submission.export", "Exports"], ["article.", "Articles"], ["htmlblock.", "Text blocks"], ["contact.", "Inbox"], ["auth.", "Sign-ins"], ["user.", "Users"], ["setting.", "Settings"], ["form", "Forms"]], q.action || "", 'data-f="action"')}
        ${q.entityType ? `<button class="chip" aria-pressed="true" data-clear>${esc(q.entityType)} ${esc(q.entityId || "")} ${icon("x", "i-sm")}</button>` : ""}
        <span class="small" style="margin-left:auto">${d.total.toLocaleString("en")} entries</span></div>
        <table class="tbl"><thead><tr><th>When</th><th>Who</th><th>What</th><th>Item</th><th>Reason</th><th>IP</th></tr></thead><tbody>${d.items.map(a => `<tr><td class="nowrap">${fmtDT(a.at)}</td><td>${esc(a.actor || (a.action.startsWith("submission.create") || a.action.startsWith("contact.create") ? "Public visitor" : "System"))}</td><td>${esc(A.auditLabel(a.action))}</td>
          <td>${a.entityType === "Submission" && a.entityId && can("applications.view") ? `<a href="#/applications/${esc(a.entityId)}">Application #${esc(a.entityId)}</a>` : a.entityType === "Article" && a.entityId ? `<a href="#/articles/${esc(a.entityId)}">Article #${esc(a.entityId)}</a>` : `${esc(a.entityType)}${a.entityId ? " #" + esc(a.entityId) : ""}`}</td>
          <td class="small">${esc(a.reason || "")}</td><td class="small code">${esc(a.ip || "")}</td></tr>`).join("")}</tbody></table>${pg.html}</div>`;
    pg.bind(v);
    $("[data-f=action]", v).onchange = e => setQuery({ action: e.target.value, page: "" });
    const cl = $("[data-clear]", v); if (cl) cl.onclick = () => setQuery({ entityType: "", entityId: "", page: "" });
  });

  /* ---------- Feature flags ---------- */
  route(/^\/flags$/, async (v, _, __, live) => {
    if (!can("flags.manage")) { v.innerHTML = locked("feature flags"); return; }
    loading(v);
    const flags = await api("GET", "/flags");
    if (!live()) return;
    v.innerHTML = `${pageHead("Feature flags", "Features shown in the design prototype that the old site did not have. This release keeps the old functions only, so all of them are off; switching one on only shows a placeholder.")}
      <div class="card-a"><div class="card-b">${flags.map(f => `<div class="setting-row"><div class="txt"><b>${esc(f.description)}</b><small class="code">${esc(f.key)}</small></div><div class="ctl"><label class="toggle"><input type="checkbox" data-flag="${esc(f.key)}" ${f.enabled ? "checked" : ""}><span></span></label></div></div>`).join("")}</div></div>`;
    $$("[data-flag]", v).forEach(cb => cb.onchange = async () => {
      try { await api("PUT", "/flags/" + encodeURIComponent(cb.dataset.flag), { enabled: cb.checked }); await A.boot(); A.refreshNav(); toast(cb.checked ? "Switched on" : "Switched off"); } catch (ex) { cb.checked = !cb.checked; apiFail(ex); }
    });
  });
})();
