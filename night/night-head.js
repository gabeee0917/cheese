/* Midnight: set the look before the first paint, so a page opened at night never flashes white.
   Reads only the theme setting; writes nothing. */
(function(){var t='midnight',d=document.documentElement;
try{var r=JSON.parse(localStorage.getItem('guitarlab-studio-v1')||'null');
 if(localStorage.getItem('gl-night-once')&&r&&r.settings&&typeof r.settings.theme==='string')t=r.settings.theme;}catch(e){}
d.setAttribute('data-theme',t==='light'?'light':'dark');
if(t==='midnight')d.setAttribute('data-palette','midnight');else d.removeAttribute('data-palette');
try{var m=document.querySelector('meta[name=theme-color]');if(m)m.setAttribute('content',t==='midnight'?'#09090b':t==='dark'?'#161e19':'#f6f7f3');}catch(e){}
})();
