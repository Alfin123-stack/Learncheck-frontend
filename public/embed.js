/*
 * Memasang kuis LearnCheck! di situs lain.
 *
 *   <script src="https://DOMAIN-LEARNCHECK/embed.js" data-materi="html-dasar" async></script>
 *
 * Atribut opsional: data-uid (ID pengguna dari situsmu), data-target (selektor tempat iframe diletakkan),
 * data-transparent="true" (latar transparan). Situsmu harus terdaftar di frame-ancestors pada vercel.json.
 * Saat bagian materi perlu dibuka ulang, sebuah event "learncheck:goto" dikirim ke window:
 *   window.addEventListener("learncheck:goto", (e) => location.hash = e.detail.anchor);
 */
(function () {
  var script = document.currentScript;
  if (!script) return;

  var base = new URL(script.src).origin;
  var slug = script.getAttribute("data-materi");
  if (!slug || !/^[A-Za-z0-9_-]{1,64}$/.test(slug)) return;

  var uid = script.getAttribute("data-uid");
  if (!uid || !/^[A-Za-z0-9_-]{1,64}$/.test(uid)) {
    try {
      uid = localStorage.getItem("learncheck:uid");
      if (!uid) {
        var bytes = new Uint8Array(16);
        crypto.getRandomValues(bytes);
        uid = Array.prototype.map.call(bytes, function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
        localStorage.setItem("learncheck:uid", uid);
      }
    } catch {
      uid = "tamu" + Math.random().toString(36).slice(2, 12);
    }
  }

  var iframe = document.createElement("iframe");
  var query = "?uid=" + encodeURIComponent(uid) + (script.getAttribute("data-transparent") === "true" ? "&bg=transparent" : "");
  iframe.src = base + "/embed/" + encodeURIComponent(slug) + query;
  iframe.title = "Kuis LearnCheck!";
  iframe.loading = "lazy";
  iframe.style.cssText = "width:100%;border:0;height:560px;";

  var target = script.getAttribute("data-target");
  var holder = target ? document.querySelector(target) : null;
  if (holder) holder.appendChild(iframe);
  else script.parentNode.insertBefore(iframe, script.nextSibling);

  window.addEventListener("message", function (event) {
    // Hanya dari iframe ini dan dari origin LearnCheck.
    if (event.source !== iframe.contentWindow || event.origin !== base) return;
    var data = event.data;
    if (!data || data.source !== "learncheck") return;

    if (data.type === "learncheck:resize") {
      var h = Number(data.height);
      if (isFinite(h)) iframe.style.height = Math.min(Math.max(Math.round(h), 200), 20000) + "px";
    } else if (data.type === "learncheck:goto-section" && /^[a-z0-9-]{1,60}$/.test(data.anchor || "")) {
      window.dispatchEvent(new CustomEvent("learncheck:goto", { detail: { anchor: data.anchor } }));
    } else if (data.type === "learncheck:completed") {
      window.dispatchEvent(new CustomEvent("learncheck:completed", { detail: { level: data.level, percentage: data.percentage } }));
    }
  });
})();
