paths={
 'home':'<path d="M3 10.5 12 3l9 7.5V21h-6v-7H9v7H3Z"/>',
 'articles':'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 8h8M8 12h8M8 16h5"/>',
 'arrow':'<path d="M5 12h14M13 6l6 6-6 6"/>',
 'linkedin':'<path fill="currentColor" stroke="none" d="M20.5 2h-17C2.67 2 2 2.68 2 3.5v17c0 .82.67 1.5 1.5 1.5h17c.83 0 1.5-.68 1.5-1.5v-17C22 2.68 21.33 2 20.5 2ZM8 19H5V9.5h3ZM6.5 8.2a1.75 1.75 0 1 1 0-3.5 1.75 1.75 0 0 1 0 3.5ZM19 19h-3v-4.62c0-1.1-.02-2.53-1.54-2.53-1.55 0-1.79 1.2-1.79 2.45V19H9.7V9.5h2.84v1.29h.04c.4-.76 1.36-1.56 2.8-1.56 3 0 3.62 1.98 3.62 4.57Z"/>',
 'x':'<path stroke="none" fill="currentColor" fill-rule="evenodd" d="M2 3h6.2l4.93 6.56L18.87 3h2.48l-7.07 8.1L22 21h-6.15l-5.34-7.01L4.35 21H1.88l7.49-8.53ZM5.55 4.65 16.71 19.4h1.8L7.39 4.65Z"/>',
}
def icon(key):
 return '<svg class="glyph" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+paths[key]+'</svg>'
