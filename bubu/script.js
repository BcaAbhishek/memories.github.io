
// Simple app state
const galleryEl = document.getElementById('gallery');
const photoInput = document.getElementById('photoInput');
const titleInput = document.getElementById('titleInput');
const mainMessage = document.getElementById('mainMessage');
const editBtn = document.getElementById('editBtn');
const slideshowBtn = document.getElementById('slideshowBtn');
const modal = document.getElementById('modal');
const slideImg = document.getElementById('slideImg');
const closeModal = document.getElementById('closeModal');
const saveBtn = document.getElementById('saveBtn');
const clearBtn = document.getElementById('clearBtn');
const printBtn = document.getElementById('printBtn');
const photoNote = document.getElementById('photoNote');
const saveNoteBtn = document.getElementById('saveNoteBtn');
const removePhotoNoteBtn = document.getElementById('removePhotoNoteBtn');

let photos = []; // {id, dataUrl, note}
let selectedId = null;

// Utilities
const uid = () => Math.random().toString(36).slice(2, 9);

function renderGallery() {
    galleryEl.innerHTML = '';
    photos.forEach(p => {
        const div = document.createElement('div'); div.className = 'thumb'; div.dataset.id = p.id;
        const img = document.createElement('img'); img.src = p.dataUrl; img.alt = p.note || 'photo';
        const note = document.createElement('div'); note.className = 'note-badge'; note.textContent = p.note || '';
        const del = document.createElement('button'); del.className = 'delete'; del.title = 'Delete photo'; del.innerHTML = '🗑';
        del.addEventListener('click', (e) => { e.stopPropagation(); removePhoto(p.id); });
        div.appendChild(img);
        if (p.note) div.appendChild(note);
        div.appendChild(del);
        div.addEventListener('click', () => { selectPhoto(p.id); });
        galleryEl.appendChild(div);
    });
}

function selectPhoto(id) {
    selectedId = id;
    const p = photos.find(x => x.id === id);
    if (p) {
        photoNote.value = p.note || '';
        // highlight selected
        [...galleryEl.children].forEach(ch => ch.style.outline = ch.dataset.id === id ? '3px solid rgba(255,107,154,0.18)' : 'none');
    }
}

function removePhoto(id) {
    photos = photos.filter(x => x.id !== id);
    if (selectedId === id) { selectedId = null; photoNote.value = ''; }
    renderGallery();
    persist();
}

photoInput.addEventListener('change', (e) => {
    const files = [...e.target.files];
    files.forEach(f => {
        const reader = new FileReader();
        reader.onload = (ev) => {
            photos.push({ id: uid(), dataUrl: ev.target.result, note: '' });
            renderGallery();
            persist();
        };
        reader.readAsDataURL(f);
    });
    photoInput.value = '';
});

titleInput.addEventListener('input', () => { mainMessage.textContent = titleInput.value || 'Hey — I\'m thinking of you. 💕'; persist(); });

editBtn.addEventListener('click', () => { titleInput.focus(); });

saveNoteBtn.addEventListener('click', () => {
    if (!selectedId) { alert('Select a photo first by tapping a thumbnail.'); return; }
    const p = photos.find(x => x.id === selectedId);
    if (p) { p.note = photoNote.value.trim(); renderGallery(); persist(); }
});

removePhotoNoteBtn.addEventListener('click', () => {
    if (!selectedId) return alert('Select a photo first.');
    const p = photos.find(x => x.id === selectedId);
    if (p) { p.note = ''; photoNote.value = ''; renderGallery(); persist(); }
});

clearBtn.addEventListener('click', () => {
    if (confirm('Clear all photos?')) { photos = []; selectedId = null; photoNote.value = ''; renderGallery(); persist(); }
});

// Slideshow
slideshowBtn.addEventListener('click', () => {
    if (photos.length === 0) { alert('Add at least one photo'); return; }
    let idx = 0; openSlide(photos[idx].dataUrl);
    const interval = setInterval(() => {
        idx = (idx + 1) % photos.length; openSlide(photos[idx].dataUrl);
    }, 2500);
    modal.dataset.interval = interval;
});

function openSlide(src) { slideImg.src = src; modal.classList.add('open'); }
closeModal.addEventListener('click', () => { modal.classList.remove('open'); clearInterval(modal.dataset.interval); delete modal.dataset.interval; });
modal.addEventListener('click', (e) => { if (e.target === modal) { modal.classList.remove('open'); clearInterval(modal.dataset.interval); delete modal.dataset.interval; } });

// Save to localStorage
function persist() {
    const state = { title: titleInput.value, photos };
    try { localStorage.setItem('sweetMessageState', JSON.stringify(state)); }
    catch (e) { console.warn('Could not persist', e); }
}

function load() {
    try {
        const raw = localStorage.getItem('sweetMessageState');
        if (!raw) return;
        const s = JSON.parse(raw);
        titleInput.value = s.title || '';
        mainMessage.textContent = s.title || mainMessage.textContent;
        photos = s.photos || [];
        renderGallery();
    } catch (e) { console.warn('load error', e); }
}

saveBtn.addEventListener('click', () => { persist(); alert('Saved locally in your browser. Open same page to continue editing.'); });

printBtn.addEventListener('click', () => {
    window.print();
});

// Initial load
load();

// Tiny accessibility: keyboard navigation for thumbnails
galleryEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { const focused = document.activeElement; if (focused && focused.dataset && focused.dataset.id) selectPhoto(focused.dataset.id); }
});

// small helper: double-click thumbnail to open single-view
galleryEl.addEventListener('dblclick', (e) => {
    const thumb = e.target.closest('.thumb'); if (!thumb) return; const id = thumb.dataset.id; const p = photos.find(x => x.id === id); if (p) openSlide(p.dataUrl);
});

// make thumbnails focusable
const observer = new MutationObserver(() => {
    [...galleryEl.children].forEach(ch => { ch.setAttribute('tabindex', 0); });
});
observer.observe(galleryEl, { childList: true });

// 🎵 Music elements
const musicInput = document.getElementById('musicInput');
const bgMusic = document.getElementById('bgMusic');
const playMusicBtn = document.getElementById('playMusicBtn');
const pauseMusicBtn = document.getElementById('pauseMusicBtn');



// 🎵 Music handling
musicInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    bgMusic.src = url;
});

playMusicBtn.addEventListener('click', () => {
    if (bgMusic.src) {
        bgMusic.play();
    } else {
        alert("Please select a music file first!");
    }
});

pauseMusicBtn.addEventListener('click', () => {
    bgMusic.pause();
});

// --- rest of your existing JS code remains same ---
