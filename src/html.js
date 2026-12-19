// Tiny HTML helpers shared by the views and the account code.

export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const dialog=(title,body,yes,act,extra)=>`<div class="modal" role="dialog" aria-modal="true" aria-labelledby="rt"><div class="card"><h2 id="rt" style="margin:0;font-size:22px">${title}</h2><p style="margin:0;font-size:15px;color:#5A5249">${body}</p>${extra||''}<button class="btn" style="background:#B3261E;color:#fff" data-act="${act}">${yes}</button><button class="btn ghost" data-act="reset-no">Cancel</button></div></div>`;
