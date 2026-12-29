try { for (const key of ['theme', 'motion']) { const saved = localStorage.getItem(key); if (saved) document.documentElement.dataset[key] = saved; } } catch {}
