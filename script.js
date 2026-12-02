let siteData = {};

// Sayfa yüklendiğinde JSON dosyasını oku
window.onload = () => {
    fetch('data.json')
        .then(response => response.json())
        .then(data => {
            siteData = data;
            createMenu();
            
            // İlk sınıfı otomatik seç ve göster
            const classes = Object.keys(siteData);
            if (classes.length > 0) {
                filterClass(classes[0]);
            } else {
                document.getElementById('gallery-container').innerHTML = "<p>Henüz içerik eklenmemiş.</p>";
            }
        })
        .catch(error => {
            console.error("Hata:", error);
            document.getElementById('gallery-container').innerHTML = "<p>Veriler yüklenemedi. Lütfen projeyi yerel sunucu (Live Server veya Python server) üzerinden açtığınızdan emin olun.</p>";
        });

    setupModalEvents();
    setupSearch(); // Arama özelliğini aktif et
};

// Menü butonlarını JSON verisindeki sınıf isimlerine göre dinamik oluştur
function createMenu() {
    const nav = document.getElementById('class-selector');
    nav.innerHTML = "";

    for (let className in siteData) {
        const btn = document.createElement('button');
        btn.innerText = className;
        btn.onclick = () => filterClass(className);
        nav.appendChild(btn);
    }
}

// Seçilen sınıfa göre içerikleri filtrele ve ekrana bas
function filterClass(className) {
    const container = document.getElementById('gallery-container');
    container.innerHTML = "";

    // Aktif buton görselini güncelle
    const buttons = document.querySelectorAll('#class-selector button');
    buttons.forEach(btn => {
        if (btn.innerText === className) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    const themes = siteData[className];

    for (let themeTitle in themes) {
        const section = document.createElement('section');
        section.className = 'theme-section';
        
        section.innerHTML = `<h2>${themeTitle}</h2>`;
        const grid = document.createElement('div');
        grid.className = 'grid-container';

        themes[themeTitle].forEach(item => {
            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
                <img src="${item.img}" alt="${item.title}" loading="lazy">
                <div class="card-info"><h3>${item.title}</h3></div>
            `;
            
            // Karta tıklandığında açıklama penceresini aç
            card.onclick = () => openModal(item);

            grid.appendChild(card);
        });

        section.appendChild(grid);
        container.appendChild(section);
    }
}

// Açıklama penceresini (Modal) verilerle doldur ve göster
function openModal(item) {
    const modal = document.getElementById('modal');
    document.getElementById('modal-img').src = item.img;
    document.getElementById('modal-title').innerText = item.title;
    
    // Açıklama kontrolü: Öncelik data.json içindedir, yoksa aciklamalar sözlüğünden çeker.
    const descriptionText = item.description && item.description.trim() !== "" 
        ? item.description 
        : (aciklamalar[item.title] || "Bu kavram için henüz bir açıklama tanımlanmamış.");

    document.getElementById('modal-desc').innerText = descriptionText;
    
    modal.classList.add('active');
}

// Modalı kapat
function closeModal() {
    const modal = document.getElementById('modal');
    modal.classList.remove('active');
}

// Modal kapatma olayları (X butonuna, siyah arka plana veya ESC tuşuna basıldığında)
function setupModalEvents() {
    const closeBtn = document.getElementById('close-btn');
    const modal = document.getElementById('modal');

    if (closeBtn) {
        closeBtn.onclick = closeModal;
    }

    // Modal dışındaki karartılmış alana tıklandığında kapat
    window.onclick = (event) => {
        if (event.target === modal) {
            closeModal();
        }
    };

    // ESC tuşuna basıldığında kapat
    window.onkeydown = (event) => {
        if (event.key === "Escape") {
            closeModal();
        }
    };
}

// Tüm sınıflarda arama yapan gelişmiş fonksiyon
function setupSearch() {
    const searchInput = document.getElementById('search-input');
    if (!searchInput) return;

    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLocaleLowerCase('tr').trim();
        const container = document.getElementById('gallery-container');

        // Eğer arama kutusu temizlendiyse aktif sınıfa geri dön
        if (searchTerm === "") {
            const activeBtn = document.querySelector('#class-selector button.active');
            if (activeBtn) {
                filterClass(activeBtn.innerText);
            } else {
                const classes = Object.keys(siteData);
                if (classes.length > 0) filterClass(classes[0]);
            }
            return;
        }

        // Arama yapılıyorsa tüm sınıflardaki temaları ve kartları tara
        container.innerHTML = "";
        let totalMatches = 0;

        for (let className in siteData) {
            const themes = siteData[className];

            for (let themeTitle in themes) {
                // Temadaki aramayla eşleşen ögeleri bul
                const matchingItems = themes[themeTitle].filter(item => 
                    item.title.toLocaleLowerCase('tr').includes(searchTerm)
                );

                if (matchingItems.length > 0) {
                    totalMatches += matchingItems.length;

                    const section = document.createElement('section');
                    section.className = 'theme-section';
                    
                    // Sınıf bilgisiyle birlikte tema başlığını yazdır
                    section.innerHTML = `<h2>${className} - ${themeTitle}</h2>`;
                    
                    const grid = document.createElement('div');
                    grid.className = 'grid-container';

                    matchingItems.forEach(item => {
                        const card = document.createElement('div');
                        card.className = 'card';
                        card.innerHTML = `
                            <img src="${item.img}" alt="${item.title}" loading="lazy">
                            <div class="card-info"><h3>${item.title}</h3></div>
                        `;
                        card.onclick = () => openModal(item);
                        grid.appendChild(card);
                    });

                    section.appendChild(grid);
                    container.appendChild(section);
                }
            }
        }

        // Hiç eşleşme bulunamadıysa uyarı mesajı göster
        if (totalMatches === 0) {
            container.innerHTML = `<p style="text-align:center; padding: 40px; font-size: 1.2rem; color: #666;">
                "<strong>${searchTerm}</strong>" kavramı tüm sınıflarda arandı fakat bulunamadı.
            </p>`;
        }
    });
}