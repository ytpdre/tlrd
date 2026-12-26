// ==UserScript==
// @name         TL·RD Bridge (UE5EA 七模型直连加速)
// @namespace    tlrd.marvis
// @version      1.0.0
// @description  为 TL·RD 模型页提供 GM_xmlhttpRequest 分块直连（绕过 AtomGit / GitHub 的跨域限制），用于 UE5EA 七模型 GLB 加速加载。
// @author       Marvis
// @match        https://ytpdre.github.io/tlrd/*
// @match        https://atomgit.com/aztcd/motion/*
// @match        https://aztcd.atomgit.net/motion/*
// @match        http://localhost/*tlrd*
// @match        http://127.0.0.1/*tlrd*
// @connect      atomgit.com
// @connect      file-cdn.gitcode.com
// @connect      raw.atomgit.com
// @connect      github.com
// @connect      release-assets.githubusercontent.com
// @connect      objects.githubusercontent.com
// @connect      github.fxxk.dedyn.io
// @connect      gh-proxy.com
// @connect      gh.jsdelivr.fyi
// @grant        GM_xmlhttpRequest
// @grant        GM.xmlHttpRequest
// @run-at       document-start
// ==/UserScript==

(function () {
  'use strict';
  if (window.__tlrdBridge) return;

  const gm = (typeof GM_xmlhttpRequest === 'function')
    ? GM_xmlhttpRequest
    : (typeof GM !== 'undefined' && GM.xmlHttpRequest ? GM.xmlHttpRequest : null);

  function nativeRange(url, start, end, timeout) {
    return fetch(url, { headers: { Range: 'bytes=' + start + '-' + end }, cache: 'no-store' })
      .then(r => {
        if (!r.ok && r.status !== 206) throw new Error('HTTP ' + r.status);
        return r.arrayBuffer();
      });
  }

  function gmRange(url, start, end, timeout) {
    return new Promise(function (resolve, reject) {
      gm({
        method: 'GET',
        url: url,
        headers: { Range: 'bytes=' + start + '-' + end },
        responseType: 'arraybuffer',
        timeout: timeout || 120000,
        onload: function (res) {
          if (res.status >= 200 && res.status < 300 && res.response) {
            resolve(res.response);
          } else {
            reject(new Error('HTTP ' + res.status));
          }
        },
        onerror: function () { reject(new Error('network error')); },
        ontimeout: function () { reject(new Error('timeout')); }
      });
    });
  }

  async function fetchRange(url, start, end, timeout) {
    if (gm) {
      try { return await gmRange(url, start, end, timeout); }
      catch (e) { return await nativeRange(url, start, end, timeout); }
    }
    return nativeRange(url, start, end, timeout);
  }

  async function fetchAll(url, size, onProgress, chunk) {
    const CH = chunk || 8 * 1024 * 1024;
    const parts = [];
    let got = 0;
    for (let off = 0; off < size; off += CH) {
      const end = Math.min(size - 1, off + CH - 1);
      const buf = await fetchRange(url, off, end);
      parts.push(new Uint8Array(buf));
      got += buf.byteLength;
      if (typeof onProgress === 'function') onProgress(got, size);
    }
    return new Blob(parts).arrayBuffer();
  }

  async function probe(url) {
    const t0 = Date.now();
    await fetchRange(url, 0, 1023);
    return Date.now() - t0;
  }

  window.__tlrdBridge = {
    version: '1.0.0',
    engine: gm ? 'GM_xmlhttpRequest' : 'fetch',
    fetchRange: fetchRange,
    fetchAll: fetchAll,
    probe: probe
  };

  console.log('[TLRD] bridge ready, engine =', window.__tlrdBridge.engine);
})();
