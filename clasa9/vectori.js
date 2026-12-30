'use strict';
(() => {
  // Conturul săgeții este independent de font și se scalează cu litera.
  const style = document.createElement('style');
  style.textContent = `
    body span.vec-mark,body span.v,body span.vector-symbol {
      display:inline-block;position:relative;line-height:1.1;
      padding-top:.35em;vertical-align:baseline;white-space:nowrap;
    }
    body span.vec-mark::before,body span.v::before,body span.vector-symbol::before {
      content:"";position:absolute;top:.02em;left:50%;right:auto;
      transform:translateX(-50%);font-size:inherit;width:100%;min-width:.74em;
      height:.31em;background:currentColor;print-color-adjust:exact;
      -webkit-print-color-adjust:exact;
      clip-path:polygon(0 39%,60% 39%,49% 0,100% 50%,49% 100%,60% 61%,0 61%);
    }`;
  document.head.append(style);
  function convert(node) {
    if (!node.data.includes('\u20d7') || !node.parentElement ||
        node.parentElement.closest('script,style,textarea,svg,math,mjx-container')) return;
    const parts = node.data.split(/([a-zA-Z])\u20d7/);
    if (parts.length === 1) return;
    const fragment = document.createDocumentFragment();
    parts.forEach((value,i) => {
      if (!(i % 2)) { if (value) fragment.append(value); return; }
      const mark = document.createElement('span');
      mark.className = 'vec-mark';
      mark.setAttribute('aria-label','vector '+value);
      mark.textContent = value;
      fragment.append(mark);
    });
    node.replaceWith(fragment);
  }
  function scan(root) {
    if (root.nodeType === 3) return convert(root);
    if (root.nodeType !== 1 || !root.textContent.includes('\u20d7')) return;
    const walker = document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(convert);
  }
  scan(document.body);
  new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'characterData') convert(record.target);
      else record.addedNodes.forEach(scan);
    }
  }).observe(document.body,{subtree:true,childList:true,characterData:true});
})();
